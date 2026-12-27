package dev.yujeen;

import com.fasterxml.jackson.databind.*;
import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ChatController {
    record Question(String q, String lang) {}
    record Document(String keys, String text) {
        long score(String query) {
            return Arrays.stream(keys.toLowerCase(Locale.ROOT).split(" ")).filter(query::contains).count();
        }
    }

    private record Knowledge(List<Document> documents, String missing) {}
    private final Map<String, Knowledge> knowledge = new HashMap<>();
    private final RestClient http;
    private final String key;

    ChatController(ObjectMapper mapper, RestClient http, @Value("${OPENAI_API_KEY:}") String key) throws IOException {
        this.http = http;
        this.key = key;
        JsonNode data;
        try (var stream = new ClassPathResource("portfolio.json").getInputStream()) {
            data = mapper.readTree(stream);
        }
        try (var stream = new ClassPathResource("translations.json").getInputStream()) {
            mapper.readTree(stream).fields().forEachRemaining(entry ->
                knowledge.put(entry.getKey(), index(data, entry.getValue())));
        }
    }

    private static Knowledge index(JsonNode data, JsonNode local) {
        var documents = new ArrayList<Document>();
        var jobs = new StringJoiner("\n\n");
        for (var job : (local.has("jobs") ? local : data).get("jobs")) jobs.add(join(job));
        documents.add(new Document(local.get("career").asText(), jobs.toString()));
        documents.add(new Document(local.get("contact").asText(),
            data.get("email").asText() + " · " + data.get("github").asText()));
        var checks = new StringJoiner("\n");
        for (var project : data.get("projects")) {
            String repo = project.get("repo").asText();
            var copy = local.path("projects").has(repo) ? local.get("projects").get(repo) : project;
            String name = project.get("name").asText();
            String tags = join(project.get("tags"));
            documents.add(new Document(name + " " + tags + " " + copy.get("keywords").asText(),
                name + " · " + tags + "\n" + copy.get("detail").asText()));
            checks.add(name + " — " + copy.get("check").asText());
        }
        documents.add(new Document(local.get("issues").asText(), local.get("notice").asText() + "\n" + checks));
        return new Knowledge(documents, local.get("missing").asText());
    }

    private static String join(JsonNode array) {
        var text = new StringJoiner(" ");
        array.forEach(v -> text.add(v.asText()));
        return text.toString();
    }

    @PostMapping("/api/chat")
    Map<String,String> chat(@RequestBody Question request) {
        String q = request.q();
        if (q == null || q.isBlank() || q.length() > 300)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        String query = q.toLowerCase(Locale.ROOT);
        String lang = knowledge.containsKey(request.lang()) ? request.lang() : "ko";
        var local = knowledge.get(lang);
        String context = local.documents().stream().filter(d -> d.score(query)>0)
            .sorted(Comparator.comparingLong((Document d) -> d.score(query)).reversed())
            .limit(2).map(Document::text).collect(Collectors.joining("\n\n"));
        if (context.isEmpty()) return Map.of("answer",local.missing());
        if (!key.isBlank()) {
            try {
                var messages = List.of(
                    Map.of("role","system","content","Reply concisely in " + Locale.forLanguageTag(lang).getDisplayLanguage(Locale.ENGLISH) + " using only these public details about Yujeen Choi. Do not present suggested checks as real experiences.\n"+context),
                    Map.of("role","user","content",q));
                String answer = http.post().uri("https://api.openai.com/v1/chat/completions")
                    .headers(h -> h.setBearerAuth(key)).contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("model","gpt-4o-mini","messages",messages))
                    .retrieve().body(JsonNode.class).at("/choices/0/message/content").asText("");
                if (!answer.isBlank()) return Map.of("answer",answer);
            } catch (RuntimeException unavailable) {
                // Return the retrieved text when generation is unavailable.
            }
        }
        return Map.of("answer",context);
    }
}
