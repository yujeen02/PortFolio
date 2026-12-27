package dev.yujeen;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class PortfolioTest {
    @Test void searchWithoutCredentials() throws Exception {
        var chat = new ChatController(new ObjectMapper(), null, "");
        assertTrue(chat.chat(new ChatController.Question("백엔드 경험", null)).get("answer").contains("FastAPI"));
        assertTrue(chat.chat(new ChatController.Question("맛집", "ko")).get("answer").contains("FoodHub"));
        assertTrue(chat.chat(new ChatController.Question("backend experience", "en")).get("answer").contains("I build"));
        assertTrue(chat.chat(new ChatController.Question("天気", "ja")).get("answer").contains("座標"));
        assertThrows(ResponseStatusException.class, () -> chat.chat(new ChatController.Question(" ", "ko")));
    }
    @Test void rejectMissingDays() {
        assertThrows(IllegalArgumentException.class, () -> ActivityController.parse("10 contributions in the last year"));
    }
}
