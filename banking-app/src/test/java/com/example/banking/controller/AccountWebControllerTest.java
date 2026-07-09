package com.example.banking.controller;

import com.example.banking.repository.AccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AccountWebControllerTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private AccountRepository accountRepository;

    @BeforeEach
    void cleanDatabase() {
        accountRepository.deleteAll();
    }

    private HttpEntity<MultiValueMap<String, String>> formRequest() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("fullName", "Jane Doe");
        form.add("email", "jane.doe@example.com");
        form.add("phone", "+14155559999");
        form.add("nationalId", "AB12345");
        form.add("accountType", "SAVINGS");
        form.add("initialDeposit", "500.00");
        return new HttpEntity<>(form, headers);
    }

    @Test
    void firstSubmit_redirectLocationHasNoJsessionid() {
        // No session cookie is sent, mimicking the very first browser submission.
        // With URL-based session tracking, Tomcat would append ;jsessionid= to the
        // redirect URL, which bypasses the controller and yields a 500 on the follow-up GET.
        ResponseEntity<String> response = restTemplate.exchange(
                "/accounts", HttpMethod.POST, formRequest(), String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        String location = response.getHeaders().getFirst(HttpHeaders.LOCATION);
        assertThat(location).isNotNull();
        assertThat(location.toLowerCase()).doesNotContain("jsessionid");
    }

    @Test
    void openAccountFlow_persistsAndHomePageRendersWithoutError() {
        restTemplate.exchange("/accounts", HttpMethod.POST, formRequest(), String.class);

        assertThat(accountRepository.count()).isEqualTo(1);

        ResponseEntity<String> home = restTemplate.getForEntity("/", String.class);
        assertThat(home.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(home.getBody()).contains("Jane Doe").contains("Existing Accounts");
    }
}
