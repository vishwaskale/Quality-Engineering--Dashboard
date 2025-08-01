package com.example.demo.controller;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MetricsControllerTest {
    @Test
    void sampleAdditionTest() {
        int a = 2;
        int b = 3;
        int sum = a + b;
        assertEquals(5, sum, "Sum should be 5");
    }

    @Test
    void sampleStringTest() {
        String s = "Quality" + "Dashboard";
        assertTrue(s.contains("Dashboard"));
    }
}
