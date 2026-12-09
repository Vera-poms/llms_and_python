import { Alert, AlertIcon, Box, Button, FormControl, FormLabel, Heading, Input, Link, Text, VStack } from "@chakra-ui/react";
import { isAxiosError } from "axios";
import { useState, type FormEvent } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import { SESSION_EXPIRED_MESSAGE, wasSessionExpired } from "../api/sessionExpired";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { resolveLastPage } from "../hooks/useRememberLastPage";

function loginError(err: unknown): string {
  if (!isAxiosError(err)) return "Something went wrong. Please try again.";
  const status = err.response?.status;
  const detail = err.response?.data?.detail;
  if (!err.response) return "Can't reach the server. Check your connection and try again.";
  if (status === 404) return "No account exists for that email. Check the address or sign up.";
  if (status === 401) return "Incorrect password. Try again or reset your password.";
  if (status === 422) return "That doesn't look like a valid email address.";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  if (status !== undefined && status >= 500) return "The server ran into a problem. Please try again shortly.";
  return typeof detail === "string" ? detail : "Could not log in. Try again.";
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(wasSessionExpired() ? SESSION_EXPIRED_MESSAGE : null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const userId = await login(email.trim().toLowerCase(), password);
      navigate(await resolveLastPage(userId), { replace: true });
    } catch (err) {
      setEmail("");
      setPassword("");
      setError(loginError(err));
      setLoading(false);
    }
  }

  return (
    <Box maxW="sm" mx="auto" mt={{ base: 12, md: 20 }} mb={10} p={{ base: 5, md: 8 }} borderWidth="2px" borderRadius="18px" bg="card-bg" w={{ base: "calc(100% - 1.5rem)", sm: "full" }}>
      <Heading size="lg" mb={6}>
        Log in
      </Heading>
      <form onSubmit={handleSubmit} aria-busy={loading}>
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Email</FormLabel>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required isDisabled={loading} autoFocus />
          </FormControl>
          <FormControl>
            <FormLabel>Password</FormLabel>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              isDisabled={loading}
            />
          </FormControl>
          {error && (
            <Alert status="error" borderRadius="md" role="alert">
              <AlertIcon />
              {error}
            </Alert>
          )}
          <Button type="submit" colorScheme="red" isLoading={loading} loadingText="Logging in…">
            Log in
          </Button>
        </VStack>
      </form>
      <Text mt={4}>
        <Link as={RouterLink} to="/forgot-password" color="blue.500">
          Forgot password?
        </Link>
      </Text>
      <Text mt={2}>
        No account?{" "}
        <Link as={RouterLink} to="/signup" color="blue.500">
          Sign up
        </Link>
      </Text>
    </Box>
  );
}
