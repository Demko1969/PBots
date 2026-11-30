"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import type { ProviderId } from "../lib/evaluation-run";
import { modelsForProvider, providerForModel, providers } from "../lib/provider-catalog.mjs";
import { setupGuide, useMessages } from "../lib/workspace-language";

export type SetupStatus = {
  enabled: boolean;
  defaultProvider?: ProviderId | null;
  providers?: ProviderOption[];
  ownerSetupRequired?: boolean;
  configured?: boolean;
  installing?: boolean;
  setupPhase?: "testing-provider" | "installing-workflows" | null;
  connected?: boolean;
  docsEnabled?: boolean;
  editorUrl?: string;
  error?: string;
};

export type ProviderOption = { id: ProviderId; name: string; model: string; label: string; configured: boolean };

function ProviderSettings({ option, defaultProvider, refresh }: {
  option: ProviderOption;
  defaultProvider?: ProviderId | null;
  refresh: () => Promise<void>;
}) {
  const { t } = useMessages();
  const [key, setKey] = useState("");
  const [modelChoice, setModelChoice] = useState<string>();
  const model = modelChoice ?? option.model;
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();
  async function update(action: "test" | "save" | "default") {
    setPending(true);
    setFeedback(undefined);
    try {
      const response = await fetch("/api/setup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, provider: option.id, model, apiKey: action === "default" ? undefined : key.trim() || undefined }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Bağlantı kontrol edilemedi.");
      if (action !== "test") await refresh();
      if (action === "save") setKey("");
      setFeedback({ text: { test: "Model bağlantısı doğrulandı.", save: "API anahtarı kaydedildi.", default: "Varsayılan model güncellendi." }[action] });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "Bağlantı kontrol edilemedi.", error: true });
    } finally { setPending(false); }
  }
  return <fieldset className="provider-settings" disabled={pending} aria-busy={pending}>
    <legend>{option.name} · {option.label}</legend>
    <small>{option.id === defaultProvider ? t("Varsayılan model") : option.configured ? t("Anahtar kayıtlı") : t("Anahtar gerekli")}</small>
    {option.id === "gemini" && <>
      <label htmlFor="provider-gemini-model">{t("Kullanılacak model")}</label>
      <select id="provider-gemini-model" value={model} onChange={event => setModelChoice(event.target.value)}>
        {modelsForProvider("gemini").map(option => <option key={option.model} value={option.model}>{option.label}</option>)}
      </select>
    </>}
    <label htmlFor={`provider-key-${option.id}`}>{option.name} {t("API anahtarı")}</label>
    <input id={`provider-key-${option.id}`} type="password" autoComplete="off" spellCheck={false}
      autoCapitalize="none" maxLength={512} value={key} onChange={event => setKey(event.target.value)} />
    <div className="provider-actions">
      <button type="button" className="text-button" onClick={() => void update("test")} disabled={!key.trim() && !option.configured}>{t("Bağlantıyı test et")}</button>
      <button type="button" className="text-button" onClick={() => void update("save")} disabled={!key.trim()}>{t("Anahtarı kaydet")}</button>
      {option.configured && (option.id !== defaultProvider || model !== option.model) && <button type="button" className="text-button" onClick={() => void update("default")}>{t("Varsayılan yap")}</button>}
    </div>
    {pending && <small role="status">{t("Sağlayıcı güncelleniyor…")}</small>}
    {feedback && <small role={feedback.error ? "alert" : "status"}>{t(feedback.text)}</small>}
  </fieldset>;
}

export default function Setup({ onStatus }: {
  onStatus: (status: SetupStatus) => void;
}) {
  const { language, t } = useMessages();
  const [status, setStatus] = useState<SetupStatus | null>(null);
  const [model, setModel] = useState<string>(providers.openai.model);
  const provider = providerForModel(model);
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/setup", { cache: "no-store" });
      const next = await response.json() as SetupStatus;
      setStatus(next);
      onStatus(next);
    } catch {
      const next = { enabled: true, connected: false, error: "Bağlantı kontrol edilemedi." };
      setStatus(next);
      onStatus(next);
    }
  }, [onStatus]);

  useEffect(() => {
    const initial = setTimeout(() => { void refresh(); }, 0);
    const timer = setInterval(() => { void refresh(); }, 5000);
    return () => { clearTimeout(initial); clearInterval(timer); };
  }, [refresh]);

  async function configure(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const submittedKey = apiKey;
    setApiKey("");
    try {
      const response = await fetch("/api/setup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: submittedKey, provider, model }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kurulum tamamlanamadı.");
      await refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Kurulum tamamlanamadı.");
    } finally { setSaving(false); }
  }

  if (!status?.enabled) return null;
  const ready = status.configured && status.connected && !status.installing;
  let setupLabel = "Kurulumu tamamla";
  if (saving || status.installing) {
    setupLabel = status.setupPhase === "installing-workflows" ? "İş akışları kuruluyor…" : "AI sağlayıcısı test ediliyor…";
  }
  return <section className={`setup-panel${ready ? " setup-ready" : ""}`} aria-live="polite">
    <h2>{ready ? t("Sistem hazır") : t("İlk kurulum")}</h2>
    {status.configured && !status.connected && <p>{t("Servis başlatılıyor…")}</p>}
    {status.ownerSetupRequired && <p className="owner-setup-notice">
      <a href={status.editorUrl || "http://localhost:5680"} target="_blank" rel="noreferrer">{t("n8n yönetici hesabı oluştur")}</a>
    </p>}
    {!status.configured && <form onSubmit={configure}>
      <label htmlFor="setup-provider">{t("AI sağlayıcısı")}</label>
      <select id="setup-provider" value={model} disabled={saving || status.installing} onChange={event => {
        if (providerForModel(event.target.value) !== provider) setApiKey("");
        setModel(event.target.value);
      }}>
        {(["openai", "claude", "gemini"] as const).flatMap(id => modelsForProvider(id).map(option =>
          <option key={option.model} value={option.model}>{option.name} · {option.label}</option>))}
      </select>
      <label htmlFor="setup-key">{t("API anahtarı")}</label>
      <input id="setup-key" type="password" autoComplete="off" spellCheck={false} autoCapitalize="none" value={apiKey}
        onChange={event => setApiKey(event.target.value)} disabled={saving || status.installing || status.ownerSetupRequired} required maxLength={512} />
      <button className="primary-button" disabled={!apiKey.trim() || saving || status.installing || !status.connected || status.ownerSetupRequired}>
        {t(setupLabel)}
      </button>
    </form>}
    {ready && <details className="provider-disclosure">
      <summary>{t("AI sağlayıcıları")}</summary>
      {status.providers?.map(option => <ProviderSettings key={option.id} option={option} defaultProvider={status.defaultProvider} refresh={refresh} />)}
    </details>}
    {(error || status.error) && <p role="alert">{t(error || status.error || "")}</p>}
    <div className="docs-settings" aria-label={t("Kurulum belgeleri")}>
      <a href={setupGuide("openai", language)}
        target="_blank" rel="noreferrer">{t("OpenAI kurulum belgesi")}</a>
      <a id="google-docs-setup" href={setupGuide("google-docs", language)}
        target="_blank" rel="noreferrer">{t("Google Docs kurulum belgesi")}</a>
    </div>
  </section>;
}
