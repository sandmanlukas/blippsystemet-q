import { login } from "@/api/user"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import useSignIn from "react-auth-kit/hooks/useSignIn";

import type { Auth } from "@blipp/db";
import { toast } from "@/hooks/use-toast"

import { useAuthMode } from "@/contexts/AuthModeContext"
import useIsAuthenticated from "react-auth-kit/hooks/useIsAuthenticated"
import { Navigate, useNavigate } from "react-router"
type AuthWithoutPassword = Omit<Auth, 'password'>;


export default function LoginForm() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const navigate = useNavigate();
  const { setAuthMode } = useAuthMode();
  const isAuthenticated = useIsAuthenticated();
  const signIn = useSignIn<AuthWithoutPassword>();


  const handleLogin = async () => {
    if (username !== "" && password !== "") {
      try {

        const response = await login({ username, password });

        if (signIn({
          auth: {
            token: response.token,
            type: 'Bearer',
          },
          userState: response.user
        })) {
          if (response.user.role === 'ADMIN') {
            setAuthMode('CCC');
            localStorage.setItem('authMode', JSON.stringify('CCC'));
          } else {
            setAuthMode(response.user.role);
            localStorage.setItem('authMode', JSON.stringify(response.user.role));
          }
          navigate('/');
        }

      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Oj! Något gick fel.",
          description: error instanceof Error ? error.message : 'Det var ett problem med att logga in.',
          duration: 4000,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Oj! Något gick fel.",
        description: "Fyll i alla fält.",
        duration: 4000,
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  }

  if (isAuthenticated) {
    return (
      <Navigate to={'/'} replace />
    )
  } else {
    return (
      <Card className="mx-auto my-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Blippsystemet</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="username">Användarnamn</Label>
            <Input
              id="username"
              placeholder="Användarnamn"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyPress}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Lösenord</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyPress}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            className="w-full"
            onClick={handleLogin}
          >Logga in</Button>
        </CardFooter>
      </Card>
    )
  }
}