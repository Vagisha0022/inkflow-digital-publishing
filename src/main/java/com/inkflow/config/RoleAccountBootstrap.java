package com.inkflow.config;

import com.inkflow.entity.User;
import com.inkflow.enums.Role;
import com.inkflow.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class RoleAccountBootstrap implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(RoleAccountBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String editorEmail;
    private final String editorPassword;
    private final String publisherEmail;
    private final String publisherPassword;

    public RoleAccountBootstrap(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${APP_BOOTSTRAP_EDITOR_EMAIL:}") String editorEmail,
            @Value("${APP_BOOTSTRAP_EDITOR_PASSWORD:}") String editorPassword,
            @Value("${APP_BOOTSTRAP_PUBLISHER_EMAIL:}") String publisherEmail,
            @Value("${APP_BOOTSTRAP_PUBLISHER_PASSWORD:}") String publisherPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.editorEmail = editorEmail;
        this.editorPassword = editorPassword;
        this.publisherEmail = publisherEmail;
        this.publisherPassword = publisherPassword;
    }

    @Override
    public void run(String... args) {
        createAccountIfConfigured("Editor", Role.EDITOR, editorEmail, editorPassword);
        createAccountIfConfigured("Publisher", Role.PUBLISHER, publisherEmail, publisherPassword);
    }

    private void createAccountIfConfigured(
            String fullName,
            Role role,
            String emailValue,
            String password) {
        String email = emailValue == null ? "" : emailValue.trim();
        boolean emailProvided = !email.isEmpty();
        boolean passwordProvided = password != null && !password.isBlank();

        if (!emailProvided && !passwordProvided) {
            return;
        }
        if (!emailProvided || !passwordProvided) {
            throw new IllegalStateException(
                    "Both bootstrap email and password must be set for the " + role + " account");
        }
        if (password.length() < 8) {
            throw new IllegalStateException(
                    "The bootstrap password for " + role + " must contain at least 8 characters");
        }

        User existingUser = userRepository.findByEmail(email).orElse(null);
        if (existingUser != null) {
            if (existingUser.getRole() != role) {
                throw new IllegalStateException(
                        "The bootstrap email already belongs to a user with a different role");
            }
            logger.info("Bootstrap {} account already exists; skipping creation", role);
            return;
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setActive(true);
        userRepository.save(user);

        logger.info("Created bootstrap {} account", role);
    }
}
