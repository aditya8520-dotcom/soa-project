package com.klef.ms.userservice;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RoleTestController {

    @GetMapping("/user/test")
    public String userAccess() {
        return "USER access granted";
    }

    @GetMapping("/admin/test")
    public String adminAccess() {
        return "ADMIN access granted";
    }
}