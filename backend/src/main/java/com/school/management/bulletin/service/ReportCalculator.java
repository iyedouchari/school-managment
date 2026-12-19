package com.school.management.bulletin.service;

import java.math.*;
import java.util.*;

public class ReportCalculator {
    private static final MathContext MC=MathContext.DECIMAL128;
    private static class Average {
        BigDecimal sum=BigDecimal.ZERO, weights=BigDecimal.ZERO;
        void add(BigDecimal score,BigDecimal weight){
            sum=sum.add(score.multiply(weight)); weights=weights.add(weight);
        }
        BigDecimal result(){return sum.divide(weights,MC);}
    }
    private final Map<Long,Average> averages=new LinkedHashMap<>();
    private final Map<Long,BigDecimal> weights=new HashMap<>();
    private final Map<Long,String> names=new HashMap<>();
    private final StringBuilder lines=new StringBuilder();
    public void add(long course,String subject,BigDecimal weight,String title,BigDecimal score,BigDecimal scale,BigDecimal coefficient){
        weights.put(course,weight); names.put(course,subject);
        averages.computeIfAbsent(course,k->new Average()).add(score.multiply(BigDecimal.valueOf(20)).divide(scale,MC),coefficient);
        lines.append(subject+" · "+title+" : "+score.stripTrailingZeros().toPlainString()+"/"+scale.stripTrailingZeros().toPlainString()+"\n");
    }
    public BigDecimal result(){
        Average total=new Average();
        averages.forEach((id,a)->total.add(a.result(),weights.get(id)));
        return averages.isEmpty()?null:total.result().setScale(2,RoundingMode.HALF_UP);
    }
    public String details(){
        StringBuilder out=new StringBuilder(lines);
        averages.forEach((id,a)->out.append(names.get(id)+" : "+a.result().setScale(2,RoundingMode.HALF_UP)+"/20\n"));
        return out.toString();
    }
}
