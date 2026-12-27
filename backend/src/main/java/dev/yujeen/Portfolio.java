package dev.yujeen;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@SpringBootApplication
public class Portfolio {
    public static void main(String[] args) {
        SpringApplication.run(Portfolio.class, args);
    }

    @Bean
    RestClient client(RestClient.Builder builder) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(4000);
        factory.setReadTimeout(10000);
        return builder.requestFactory(factory).build();
    }
}
