import { useState } from "react";
import type { SubmitEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { RegisterPanel } from "../components/RegisterPanel";
import type { RegisterForm } from "../types/auth";

export function RegisterPage() {
    const { isAuthenticated, loading, register } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const redirectTo = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/courses'
    const [validationError, setValidationError] = useState('')
    const [form, setForm] = useState<RegisterForm>({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    })

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setValidationError('')
        if (
            !form.username.trim() ||
            !form.email.trim() ||
            !form.password ||
            !form.confirmPassword
        ) {
            setValidationError('Uzupełnij wszystkie pola.')
            return
        }

        if (form.password.length < 6) {
            setValidationError('Hasło musi mieć co najmniej 6 znaków.')
            return
        }

        if (form.password !== form.confirmPassword) {
            setValidationError('Hasła nie są identyczne.')
            return
        }

        try {
            await register(form)
            navigate(redirectTo, { replace: true })
        } catch {

        }
    }

    return (
        <RegisterPanel
            form={form}
            loading={loading}
            validationError={validationError}
            onFormChange={setForm}
            onSubmit={(event) => void handleSubmit(event)}
        />
    )
}