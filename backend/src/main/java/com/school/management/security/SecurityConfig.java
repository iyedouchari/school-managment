package com.school.management.security;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
public class SecurityConfig {
    @Bean BCryptPasswordEncoder encoder(){return new BCryptPasswordEncoder();}
    @Bean SecretKey key(@Value("${school.secret}") String secret){
        byte[] bytes=secret.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        if(bytes.length==0) bytes=new SecureRandom().generateSeed(32);
        if(bytes.length<32) throw new IllegalArgumentException("JWT_SECRET: 32 octets minimum");
        return new SecretKeySpec(bytes,"HmacSHA256");
    }
    @Bean JwtEncoder jwtEncoder(SecretKey key){return new NimbusJwtEncoder(new ImmutableSecret<>(key));}
    @Bean JwtDecoder jwtDecoder(SecretKey key){return NimbusJwtDecoder.withSecretKey(key).build();}
    @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.csrf(c->c.disable())
            .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a->a.requestMatchers(org.springframework.http.HttpMethod.GET,"/api/health").permitAll()
                .requestMatchers("/api/v1/auth/login","/api/v1/auth/inscription","/api/v1/auth/register","/api/auth/login","/api/auth/register","/api/auth/forgot-password","/api/auth/reset-password","/api/v1/auth/reset-password").permitAll()
                .anyRequest().authenticated())
            .oauth2ResourceServer(o->o.jwt(j->{})).build();
    }
}
