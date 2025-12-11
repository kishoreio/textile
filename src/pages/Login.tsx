import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Eye, EyeOff, Wallet } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "@tanstack/react-router";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login, isLoading } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(email, password);
            router.navigate({ to: '/' });
        } catch (error) {
            console.error('Login failed:', error);
        }
    };
    return (
        <div className="w-full h-screen bg-white p-4">
            <div className="flex w-full h-full rounded-3xl shadow-lg overflow-hidden">
                {/* Left gradient panel */}
                <div className="hidden md:flex flex-col justify-between w-1/2 bg-gradient-to-br from-orange-100 via-orange-200 to-orange-400 p-8">
                    <div>
                        <span className="inline-block mb-8">
                            <img src="/logo-black.png" alt="aeiforo-logo" className="w-[120px]" />
                        </span>
                    </div>
                    <div className="flex-1 flex flex-col justify-end">
                        <h2 className="text-3xl font-bold text-black leading-tight mb-2">Track. Trace. Transform Sustainability.</h2>
                    </div>
                </div>
                {/* Right form panel */}
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="w-full max-w-md">
                        <h1 className="text-3xl font-bold mb-2">Welcome to Your DPP</h1>
                        <p className="text-gray-500 mb-8 max-w-sm leading-relaxed">Log in to access your dashboard, or create a new account to start managing traceability, compliance, and sustainability — all in one place.</p>
                        <form onSubmit={handleSubmit} className="w-full space-y-5">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    className="w-full"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        className="w-full pr-10"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <Button type="button" variant="ghost" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2">
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </Button>
                                </div>
                            </div>
                            <Button
                                type="submit"
                                className="w-full mt-2 shadow-lg bg-black text-white hover:bg-gray-900"
                                disabled={isLoading}
                            >
                                {isLoading ? "Logging in..." : "Login"}
                            </Button>
                        </form>
                        <div className="flex items-center w-full my-6">
                            <div className="flex-grow h-px bg-gray-200" />
                            <span className="mx-4 text-gray-400 text-sm">or continue with</span>
                            <div className="flex-grow h-px bg-gray-200" />
                        </div>
                        <Button variant="outline" className="w-full flex items-center gap-2">
                            <Wallet size={18} />
                            <span className="text-sm font-medium">Connect with wallet</span>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

