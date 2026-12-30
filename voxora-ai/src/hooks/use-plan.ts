import { PLAN_LIMITS } from "@/lib/plan";
import { useAuth } from "@clerk/expo";

export function usePlan() {
    const { has } = useAuth();
    const pro = has?.({ plan: "pro" }) ?? false;

    return {
        pro,
        limits: pro ? PLAN_LIMITS.pro : PLAN_LIMITS.free,
    }
};