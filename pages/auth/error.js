import { useRouter } from "next/router";
import Link from "next/link";

export default function AuthError() {
  const router = useRouter();
  const { error } = router.query;

  const errorMessages = {
    Configuration: "There is a problem with the server configuration.",
    AccessDenied: "You do not have permission to sign in.",
    Verification:
      "The verification token has expired or has already been used.",
    Default: "An error occurred during authentication.",
  };

  const errorMessage = errorMessages[error] || errorMessages.Default;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full">
        <div className="bg-white py-8 px-4 shadow-lg rounded-lg sm:px-10">
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600">
                Authentication Error
              </h2>
              <p className="mt-2 text-gray-600">{errorMessage}</p>
              {error && (
                <p className="mt-2 text-sm text-gray-500">
                  Error code: {error}
                </p>
              )}
            </div>

            <div className="flex flex-col space-y-3">
              <Link href="/login">
                <a className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                  Try Again
                </a>
              </Link>
              <Link href="/">
                <a className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  Go Home
                </a>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
