package dev.yujeen;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ActivityController {
    private final RestClient http;
    private final String token;
    private Activity cached;
    private long expires;

    record Activity(int total, List<List<Object>> days) {
        Activity {
            if (days.size() < 350) throw new IllegalArgumentException("Incomplete calendar");
        }
    }

    ActivityController(RestClient http, @Value("${GITHUB_TOKEN:}") String token) {
        this.http = http;
        this.token = token;
    }

    @GetMapping("/api/github")
    synchronized Activity activity() {
        if (System.currentTimeMillis() >= expires) {
            try {
                cached = load();
                expires = System.currentTimeMillis() + 900_000;
            } catch (RuntimeException unavailable) {
                expires = System.currentTimeMillis() + 30_000;
            }
        }
        if (cached == null) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        return cached;
    }

    private Activity load() {
        if (!token.isBlank()) {
            try {
                var body = http.post().uri("https://api.github.com/graphql")
                    .headers(h -> h.setBearerAuth(token)).contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("query", """
                        {user(login:"yujeen02"){contributionsCollection{contributionCalendar{
                          totalContributions weeks{contributionDays{date contributionLevel}}
                        }}}}
                        """)).retrieve().body(JsonNode.class);
                var calendar = body.at("/data/user/contributionsCollection/contributionCalendar");
                var levels = List.of("NONE","FIRST_QUARTILE","SECOND_QUARTILE","THIRD_QUARTILE","FOURTH_QUARTILE");
                var days = new ArrayList<List<Object>>();
                for (var week : calendar.path("weeks")) {
                    for (var day : week.path("contributionDays")) {
                        days.add(List.of(day.path("date").asText(), levels.indexOf(day.path("contributionLevel").asText())));
                    }
                }
                return new Activity(calendar.path("totalContributions").asInt(), days);
            } catch (RuntimeException unavailable) {
                // Public calendar also works when the GitHub token expires.
            }
        }
        return parse(http.get().uri("https://github.com/users/yujeen02/contributions")
            .retrieve().body(String.class));
    }

    static Activity parse(String html) {
        var total = Pattern.compile("([0-9,]+)\\s+contributions?\\s+in the last year").matcher(html);
        if (!total.find()) throw new IllegalArgumentException("Missing total");
        var cells = Pattern.compile("data-date=\"([0-9-]+)\"[^>]*data-level=\"([0-4])\"").matcher(html);
        var days = new ArrayList<List<Object>>();
        while (cells.find()) days.add(List.of(cells.group(1), Integer.parseInt(cells.group(2))));
        days.sort(Comparator.comparing(d -> d.getFirst().toString()));
        return new Activity(Integer.parseInt(total.group(1).replace(",", "")), days);
    }
}
