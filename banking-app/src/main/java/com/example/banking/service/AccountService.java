package com.example.banking.service;

import com.example.banking.dto.AccountRequest;
import com.example.banking.exception.DuplicateAccountException;
import com.example.banking.model.Account;
import com.example.banking.repository.AccountRepository;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final SecureRandom random = new SecureRandom();

    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    public Account openAccount(AccountRequest request) {
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateAccountException("An account with this email already exists");
        }
        if (accountRepository.existsByNationalId(request.getNationalId())) {
            throw new DuplicateAccountException("An account with this national ID already exists");
        }

        Account account = new Account();
        account.setFullName(request.getFullName().trim());
        account.setEmail(request.getEmail().trim().toLowerCase());
        account.setPhone(request.getPhone().trim());
        account.setNationalId(request.getNationalId().trim());
        account.setAccountType(request.getAccountType());
        account.setInitialDeposit(request.getInitialDeposit());
        account.setAccountNumber(generateAccountNumber());
        account.setCreatedAt(LocalDateTime.now());

        return accountRepository.save(account);
    }

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    private String generateAccountNumber() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 10; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }
}
