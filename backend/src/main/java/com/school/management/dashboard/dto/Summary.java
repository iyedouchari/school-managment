package com.school.management.dashboard.dto;

import java.math.*;
import java.util.*;

public record Summary(Long inscription,Long periode,BigDecimal classe,int rang,int effectif,Map<Long,Subject> subjects) {}
