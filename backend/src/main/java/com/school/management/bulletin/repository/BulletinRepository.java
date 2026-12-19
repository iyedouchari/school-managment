package com.school.management.bulletin.repository;

import com.school.management.bulletin.entity.Bulletin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BulletinRepository extends JpaRepository<Bulletin,Long> {
}
