package com.Teddy.backend.controller;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;
import java.util.Collections;

/**
 * Global CORS configuration for the application.
 * This ensures all endpoints can be accessed from the frontend applications.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    /**
     * Adds CORS mappings to all endpoints.
     * This applies to all controller-based endpoints.
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(
                    "http://localhost:3000", 
                    "https://learn-lake-managing-workshops.trycloudflare.com"
                ) // Frontend URLs
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600); // 1 hour
    }

    /**
     * Creates a CORS filter for requests that don't go through controllers.
     * This applies to static resources and other filter-based endpoints.
     */
    @Bean
    public CorsFilter corsFilter() {
        final UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        final CorsConfiguration config = new CorsConfiguration();
        
        // Allow credentials
        config.setAllowCredentials(true);
        
        // Allow requests from the frontend
        config.setAllowedOrigins(Arrays.asList(
            "http://localhost:3000",
            "https://learn-lake-managing-workshops.trycloudflare.com"
        ));
        
        // Allow common HTTP methods
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        
        // Allow all headers
        config.setAllowedHeaders(Arrays.asList("Origin", "Content-Type", "Accept", "Authorization"));
        
        // Expose headers that might be needed by the frontend
        config.setExposedHeaders(Arrays.asList("Content-Disposition"));
        
        // Cache preflight response for 1 hour
        config.setMaxAge(3600L);
        
        // Apply this configuration to all paths
        source.registerCorsConfiguration("/**", config);
        
        return new CorsFilter(source);
    }
}
