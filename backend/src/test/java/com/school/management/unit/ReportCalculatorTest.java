package com.school.management.unit;

import com.school.management.bulletin.service.ReportCalculator;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ReportCalculatorTest {
    @Test void zeroCountsWithItsOwnWeight(){
        var calc=new ReportCalculator();
        calc.add(1,"Math",BigDecimal.ONE,"A",BigDecimal.ZERO,BigDecimal.TEN,BigDecimal.valueOf(3));
        calc.add(1,"Math",BigDecimal.ONE,"B",BigDecimal.TEN,BigDecimal.TEN,BigDecimal.ONE);
        assertEquals(new BigDecimal("5.00"),calc.result());
    }
    @Test void weightsAndMissingGrades(){
        var calc=new ReportCalculator();
        assertNull(calc.result());
        calc.add(1,"Math",BigDecimal.valueOf(2),"DS",BigDecimal.valueOf(8),BigDecimal.TEN,BigDecimal.ONE);
        calc.add(2,"Sport",BigDecimal.ONE,"Test",BigDecimal.TEN,BigDecimal.valueOf(20),BigDecimal.ONE);
        assertEquals(new BigDecimal("14.00"),calc.result());
    }
}
