package com.auction.payment.client;

import com.auction.payment.security.JwtUtil;
import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;

@Configuration
public class FeignInternalAuthConfig {

    @Bean
    public RequestInterceptor internalServiceAuthInterceptor(JwtUtil jwtUtil) {
        return template -> template.header(
                HttpHeaders.AUTHORIZATION,
                "Bearer " + jwtUtil.generateInternalServiceToken()
        );
    }
}
