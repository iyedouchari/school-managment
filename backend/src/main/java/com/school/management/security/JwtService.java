package com.school.management.security;

import com.school.management.utilisateur.entity.Utilisateur;
import java.time.*;
import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

@Service
public class JwtService {
    private final JwtEncoder jwt;
    public JwtService(JwtEncoder jwt){this.jwt=jwt;}
    public String issue(Utilisateur u){
        var now=Instant.now();
        var claims=JwtClaimsSet.builder().subject(u.id.toString()).issuedAt(now).expiresAt(now.plusSeconds(3600))
            .claim("rev",u.revision).build();
        var header=JwsHeader.with(MacAlgorithm.HS256).build();
        return jwt.encode(JwtEncoderParameters.from(header,claims)).getTokenValue();
    }
}
