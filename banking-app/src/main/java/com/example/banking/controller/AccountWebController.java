package com.example.banking.controller;

import com.example.banking.dto.AccountRequest;
import com.example.banking.exception.DuplicateAccountException;
import com.example.banking.model.Account;
import com.example.banking.model.AccountType;
import com.example.banking.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AccountWebController {

    private final AccountService accountService;

    public AccountWebController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/")
    public String index(Model model) {
        if (!model.containsAttribute("accountRequest")) {
            model.addAttribute("accountRequest", new AccountRequest());
        }
        model.addAttribute("accountTypes", AccountType.values());
        model.addAttribute("accounts", accountService.getAllAccounts());
        return "index";
    }

    @PostMapping("/accounts")
    public String openAccount(@Valid @ModelAttribute("accountRequest") AccountRequest accountRequest,
                              BindingResult bindingResult,
                              Model model,
                              RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("accountTypes", AccountType.values());
            model.addAttribute("accounts", accountService.getAllAccounts());
            return "index";
        }

        try {
            Account account = accountService.openAccount(accountRequest);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Account opened successfully! Account number: " + account.getAccountNumber());
        } catch (DuplicateAccountException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            model.addAttribute("accountTypes", AccountType.values());
            model.addAttribute("accounts", accountService.getAllAccounts());
            return "index";
        }

        return "redirect:/";
    }
}
