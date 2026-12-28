import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getApiUrl } from "@/lib/config/api";

type ServerSession = {
    session: {
        token: string;
    };
    user: {
        id: string;
        role?: string;
        sellerStatus?: "pending" | "approved" | "rejected" | "suspended" | null;
    };
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export const readApiJson = async (response: Response): Promise<unknown> => {
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("json")) {
        throw new Error(
            `Expected JSON from the API, but received ${contentType || "an unknown content type"} (HTTP ${response.status}). Check API_URL and that the requested API route is registered.`,
        );
    }

    return response.json();
};

export const getSession = async (): Promise<ServerSession | null> => {
    const cookie = (await headers()).get("cookie");
    if (!cookie) {
        return null;
    }

    const response = await fetch(getApiUrl("auth/get-session"), {
        headers: { cookie },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`Could not read the authentication session (${response.status}).`);
    }

    const result = await readApiJson(response);
    if (
        !isRecord(result) ||
        !isRecord(result.session) ||
        typeof result.session.token !== "string" ||
        !isRecord(result.user) ||
        typeof result.user.id !== "string"
    ) {
        return null;
    }

    return {
        session: { token: result.session.token },
        user: {
            id: result.user.id,
            ...(typeof result.user.role === "string" ? { role: result.user.role } : {}),
            ...(result.user.sellerStatus === null ||
            result.user.sellerStatus === "pending" ||
            result.user.sellerStatus === "approved" ||
            result.user.sellerStatus === "rejected" ||
            result.user.sellerStatus === "suspended"
                ? { sellerStatus: result.user.sellerStatus }
                : {}),
        },
    };
};

export const protectedMutation = async (
    api: string,
    method: string,
    data?: unknown,
) => {
    const headers = new Headers({
        authorization: `Bearer ${await getToken()}`,
    });
    if (data !== undefined) {
        headers.set("content-type", "application/json");
    }

    const response = await fetch(api, {
        method,
        headers,
        ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
    });

    if (response.status === 401 || response.status === 403) {
        redirect("/unauthorized");
    }

    const result = await readApiJson(response);
    if (!response.ok) {
        const errorMessage =
            isRecord(result) &&
            isRecord(result.error) &&
            typeof result.error.message === "string"
                ? result.error.message
                : isRecord(result) && typeof result.message === "string"
                  ? result.message
                  : "Request failed.";
        throw new Error(errorMessage);
    }

    return result;
};

export const authFetch = async (api: string, options?: RequestInit) => {
    const token = await getToken();
    const requestHeaders = new Headers(options?.headers);
    requestHeaders.set("authorization", `Bearer ${token}`);

    const response = await fetch(api, {
        ...options,
        headers: requestHeaders,
    });

    if (response.status === 401 || response.status === 403) {
        redirect("/unauthorized");
    }

    return response;
};

export const getToken = async () => {
    const cookie = (await headers()).get("cookie");
    if (!cookie) {
        redirect("/unauthorized");
    }

    const response = await fetch(getApiUrl("auth/token"), {
        headers: { cookie },
        cache: "no-store",
    });
    if (response.status === 401 || response.status === 403) {
        redirect("/unauthorized");
    }
    if (!response.ok) {
        throw new Error(`Could not get an API access token (${response.status}).`);
    }

    const result = await readApiJson(response);
    if (!isRecord(result) || typeof result.token !== "string") {
        throw new Error("The authentication service returned an invalid access token.");
    }
    return result.token;
};

export const requireRole = async (role: string) => {
    const session = await getSession();
    if (!session || session?.user.role !== role) {
        redirect("/unauthorized");
    }
    return session;
};

export const requireBuyer = async (
    unauthenticatedRedirect = "/unauthorized",
) => {
    const session = await getSession();
    if (!session) {
        redirect(unauthenticatedRedirect);
    }

    const canBuy =
        session.user.role === "user" ||
        (session.user.role === "seller" &&
            session.user.sellerStatus === "approved");
    if (!canBuy) {
        redirect("/unauthorized");
    }

    return session;
};

export const requireApprovedSeller = async () => {
    const session = await requireRole("seller");
    if (session.user.sellerStatus !== "approved") {
        redirect("/dashboard/seller");
    }
    return session;
};

export const requireSellerApplicationAccess = async () => {
    const session = await getSession();
    const canApply =
        session?.user.role === "user" ||
        (session?.user.role === "seller" &&
            (session.user.sellerStatus === "pending" ||
                session.user.sellerStatus === "rejected"));

    if (!session || !canApply) {
        redirect("/unauthorized");
    }

    return session;
};