import { useEffect, useState, useCallback } from "react";
import {
    askGemini,
    deleteLessonPlan,
    getUserLessonPlans,
    saveLessonPlan,
    updateLessonPlanTitle,
} from "../gemini/gemini.service";
import { buildLessonPlanPrompt } from "../gemini/gemini.config";
import type { LessonPlan, LessonPlanContent } from "../types/gemini";
import type {UseDashboardParams} from "@/types/common.ts";

function extractJson(text: string): string {
    return text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
}

export const RUBRICA_ORDER: {
    key: "Em Desenvolvimento" | "Bom" | "Excelente";
    color: string;
}[] = [
    {
        key: "Em Desenvolvimento",
        color: "bg-red-500/10 border-red-500/20 text-red-400",
    },
    {
        key: "Bom",
        color: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
    },
    {
        key: "Excelente",
        color: "bg-green-500/10 border-green-500/20 text-green-400",
    },
];

export function useDashboard({ userId }: UseDashboardParams) {
    const [plans, setPlans] = useState<LessonPlan[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // form state
    const [topic, setTopic] = useState("");
    const [gradeLevel, setGradeLevel] = useState("");
    const [subject, setSubject] = useState("");

    const loadPlans = useCallback(async () => {
        if (!userId) return;

        try {
            const data = await getUserLessonPlans(userId);
            setPlans(data);
        } catch (err) {
            console.error(err);
        } finally {
            setFetching(false);
        }
    }, [userId]);

    useEffect(() => {
        loadPlans();
    }, [loadPlans]);

    async function generatePlan(e: React.FormEvent) {
        e.preventDefault();
        if (!userId || !topic || !gradeLevel || !subject) return;

        setLoading(true);
        setError(null);

        try {
            const prompt = buildLessonPlanPrompt({
                tema: topic,
                ano_escolar: gradeLevel,
                disciplina: subject,
            });

            const responseText = await askGemini({ prompt });

            const cleanJson = extractJson(responseText);
            const content: LessonPlanContent = JSON.parse(cleanJson);

            const newPlan = await saveLessonPlan({
                user_id: userId,
                title: `${topic}`,
                topic,
                grade_level: gradeLevel,
                subject,
                content,
            });

            setPlans((prev) => [newPlan, ...prev]);
            setTopic("");
            setGradeLevel("");
            setSubject("");
        } catch (err) {
            console.error("Erro ao gerar plano: ", err);
            setError("Erro ao gerar plano de aula. Tente novamente.");
        } finally {
            setLoading(false);
        }
    }

    async function deletePlan(id: string) {
        try {
            await deleteLessonPlan(id);
            setPlans((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            console.error(err);
        }
    }

    async function renamePlan(id: string, newTitle: string) {
        try {
            await updateLessonPlanTitle(id, newTitle);
            setPlans((prev) =>
                prev.map((p) =>
                    p.id === id ? { ...p, title: newTitle } : p
                )
            );
        } catch (err) {
            console.error(err);
        }
    }

    return {
        // data
        plans,
        loading,
        fetching,
        error,

        // form
        topic,
        gradeLevel,
        subject,
        setTopic,
        setGradeLevel,
        setSubject,

        // actions
        generatePlan,
        deletePlan,
        renamePlan,
    };
}
