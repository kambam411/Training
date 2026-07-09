package com.example.banking.service;

import com.example.banking.dto.AccountRequest;
import com.example.banking.exception.DuplicateAccountException;
import com.example.banking.model.Account;
import com.example.banking.model.AccountType;
import com.example.banking.repository.AccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AccountServiceTest {

    private AccountRepository accountRepository;
    private AccountService accountService;

    @BeforeEach
    void setUp() {
        accountRepository = mock(AccountRepository.class);
        accountService = new AccountService(accountRepository);
    }

    private AccountRequest validRequest() {
        AccountRequest request = new AccountRequest();
        request.setFullName("Jane Doe");
        request.setEmail("Jane@Example.com");
        request.setPhone("+14155550123");
        request.setNationalId("AB12345");
        request.setAccountType(AccountType.SAVINGS);
        request.setInitialDeposit(new BigDecimal("100.00"));
        return request;
    }

    @Test
    void openAccount_persistsAccountWithGeneratedFields() {
        when(accountRepository.existsByEmail(any())).thenReturn(false);
        when(accountRepository.existsByNationalId(any())).thenReturn(false);
        when(accountRepository.save(any(Account.class))).thenAnswer(i -> i.getArgument(0));

        Account saved = accountService.openAccount(validRequest());

        assertThat(saved.getFullName()).isEqualTo("Jane Doe");
        assertThat(saved.getAccountType()).isEqualTo(AccountType.SAVINGS);
        assertThat(saved.getInitialDeposit()).isEqualByComparingTo("100.00");
        assertThat(saved.getAccountNumber()).hasSize(10).containsPattern("\\d{10}");
        assertThat(saved.getCreatedAt()).isNotNull();
    }

    @Test
    void openAccount_normalisesEmailToLowercaseAndTrims() {
        when(accountRepository.existsByEmail(any())).thenReturn(false);
        when(accountRepository.existsByNationalId(any())).thenReturn(false);
        when(accountRepository.save(any(Account.class))).thenAnswer(i -> i.getArgument(0));

        AccountRequest request = validRequest();
        request.setEmail("  Jane@Example.com  ");
        request.setFullName("  Jane Doe  ");

        Account saved = accountService.openAccount(request);

        assertThat(saved.getEmail()).isEqualTo("jane@example.com");
        assertThat(saved.getFullName()).isEqualTo("Jane Doe");
    }

    @Test
    void openAccount_throwsWhenEmailAlreadyExists() {
        when(accountRepository.existsByEmail(any())).thenReturn(true);

        assertThatThrownBy(() -> accountService.openAccount(validRequest()))
                .isInstanceOf(DuplicateAccountException.class)
                .hasMessageContaining("email");
    }

    @Test
    void openAccount_throwsWhenNationalIdAlreadyExists() {
        when(accountRepository.existsByEmail(any())).thenReturn(false);
        when(accountRepository.existsByNationalId(any())).thenReturn(true);

        assertThatThrownBy(() -> accountService.openAccount(validRequest()))
                .isInstanceOf(DuplicateAccountException.class)
                .hasMessageContaining("national ID");
    }

    @Test
    void getAllAccounts_delegatesToRepository() {
        Account account = new Account();
        when(accountRepository.findAll()).thenReturn(java.util.List.of(account));

        assertThat(accountService.getAllAccounts()).containsExactly(account);
    }
}
