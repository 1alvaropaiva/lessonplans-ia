import { Button } from "@/components/ui/button";
import {useSocialAuth} from "@/auth/services/authSocial.service.ts";
import GoogleIcon from '@mui/icons-material/Google';

export function GoogleButton({ label }: { label: string }) {
    const { handleGoogleLogin, loading } = useSocialAuth();

    return (
        <Button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex cursor-pointer items-center justify-center gap-2"
            variant="outline"
        >
            <GoogleIcon className="h-5 w-5" />
            {loading ? "Conectando..." : label}
        </Button>
    );
}