"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useId,
  useState,
} from "react";
import { checkNumeric, show, type Verdict } from "@/lib/exercise";

/* ============================================================
   KONTEKST

   Ota-komponent bolalarni izlamaydi. Har bir qism kontekstga
   qarab o'zini ko'rsatadi yoki yashiradi. Bu MDX qanday o'rashidan
   qat'i nazar ishlaydi.

   Joylashuv tartibi CSS `order` bilan boshqariladi:
   savol → javob maydoni → ishora → yechim
   ============================================================ */

type Ctx = {
  kind: "numeric" | "choice";
  showHint: boolean;
  showSolution: boolean;
  /** Tanlangan variantning kaliti */
  pickedKey: string | null;
  pick: (key: string, correct: boolean, why?: string) => void;
  answered: boolean;
};

const ExCtx = createContext<Ctx | null>(null);

function useEx(): Ctx {
  const c = useContext(ExCtx);
  if (!c) {
    // Mashqdan tashqarida ishlatilgan — mazmun baribir ko'rsatiladi
    return {
      kind: "numeric",
      showHint: true,
      showSolution: true,
      pickedKey: null,
      pick: () => {},
      answered: false,
    };
  }
  return c;
}

/* ============================================================
   BO'LIMLAR
   ============================================================ */

export function Question({ children }: { children: ReactNode }) {
  return <div className="ex-question">{children}</div>;
}

export function Hint({ children }: { children: ReactNode }) {
  const { showHint } = useEx();
  if (!showHint) return null;
  return (
    <div className="ex-block ex-hint">
      <p className="ex-block-head">Ishora</p>
      {children}
    </div>
  );
}

export function Solution({ children }: { children: ReactNode }) {
  const { showSolution } = useEx();
  if (!showSolution) return null;
  return (
    <div className="ex-block ex-solution">
      <p className="ex-block-head">Yechim</p>
      {children}
    </div>
  );
}

export function Choice({
  children,
  correct = false,
  why,
}: {
  children: ReactNode;
  correct?: boolean;
  why?: string;
}) {
  const key = useId();
  const { pickedKey, pick, answered } = useEx();

  const chosen = pickedKey === key;
  const cls = chosen
    ? correct
      ? " is-correct"
      : " is-wrong"
    : answered && correct
    ? " is-answer"
    : "";

  return (
    <button
      type="button"
      className={`ex-opt${cls}`}
      aria-pressed={chosen}
      onClick={() => pick(key, correct, why)}
    >
      <span className="ex-opt-mark" aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}

/* ============================================================
   ASOSIY KOMPONENT
   ============================================================ */

type Common = { label?: string; children: ReactNode };

type NumericProps = Common & {
  type: "numeric";
  answer: number;
  tolerance?: number;
  unit?: string;
};

type ChoiceProps = Common & { type: "choice" };

export default function Exercise(props: NumericProps | ChoiceProps) {
  return props.type === "numeric" ? (
    <NumericExercise {...props} />
  ) : (
    <ChoiceExercise {...props} />
  );
}

/* ------------------------------------------------------------
   SONLI JAVOB
   ------------------------------------------------------------ */

function NumericExercise({
  label = "Mashq",
  answer,
  tolerance = 0.5,
  unit,
  children,
}: NumericProps) {
  const uid = useId();

  const [raw, setRaw] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [value, setValue] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const submit = () => {
    const r = checkNumeric(raw, answer, tolerance);
    setVerdict(r.verdict);
    setValue(r.value);

    if (r.verdict === "correct") {
      setShowSolution(true);
      return;
    }
    if (r.verdict === "wrong" || r.verdict === "close") {
      const n = attempts + 1;
      setAttempts(n);
      // Birinchi xatoda ishora, ikkinchisidan keyin to'liq yechim
      if (n === 1) setShowHint(true);
      if (n >= 2) setShowSolution(true);
    }
  };

  const tone =
    verdict === "correct"
      ? "result"
      : verdict === "close"
      ? "reaction"
      : verdict === "wrong"
      ? "force"
      : "neutral";

  const ctx: Ctx = {
    kind: "numeric",
    showHint,
    showSolution,
    pickedKey: null,
    pick: () => {},
    answered: verdict !== null,
  };

  return (
    <ExCtx.Provider value={ctx}>
      <section className={`ex tone-${tone}`} aria-labelledby={`${uid}-t`}>
        <p className="ex-label" id={`${uid}-t`}>
          {label}
        </p>

        <div className="ex-body">
          {children}

          <div className="ex-controls">
            <div className="ex-row">
              <input
                type="text"
                inputMode="decimal"
                value={raw}
                placeholder="0,0"
                aria-label={`${label} javobi${unit ? `, ${unit}` : ""}`}
                onChange={(e) => setRaw(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
              />
              {unit && <span className="ex-unit">{unit}</span>}
              <button type="button" className="ex-check" onClick={submit}>
                Tekshirish
              </button>
              {!showHint && verdict !== "correct" && (
                <button
                  type="button"
                  className="ex-ghost"
                  onClick={() => setShowHint(true)}
                >
                  Ishora
                </button>
              )}
            </div>

            {verdict === "empty" && (
              <p className="ex-msg">Javobni son ko'rinishida kiriting.</p>
            )}
            {verdict === "invalid" && (
              <p className="ex-msg">
                Kiritilgan qiymat son emas. Kasr qismini vergul yoki nuqta
                bilan ajrating.
              </p>
            )}
            {verdict === "correct" && (
              <p className="ex-msg is-ok">
                <b>To&apos;g&apos;ri javob.</b>
              </p>
            )}
            {verdict === "close" && (
              <p className="ex-msg is-close">
                <b>Javob yaqin, lekin aniq emas.</b> Kiritilgan qiymat{" "}
                {value !== null ? show(value) : "—"}
                {unit ? ` ${unit}` : ""}. Usul to&apos;g&apos;ri tanlangan
                bo&apos;lishi mumkin — yaxlitlash va arifmetikani tekshiring.
              </p>
            )}
            {verdict === "wrong" && (
              <p className="ex-msg is-wrong">
                <b>Javob mos kelmadi.</b> Kiritilgan qiymat{" "}
                {value !== null ? show(value) : "—"}
                {unit ? ` ${unit}` : ""}.
              </p>
            )}

            {!showSolution && attempts >= 1 && (
              <button
                type="button"
                className="ex-ghost ex-reveal"
                onClick={() => setShowSolution(true)}
              >
                Yechimni ko&apos;rsatish
              </button>
            )}
          </div>

          {showSolution && (
            <p className="ex-answer">
              Javob: {show(answer)}
              {unit ? ` ${unit}` : ""}
            </p>
          )}
        </div>
      </section>
    </ExCtx.Provider>
  );
}

/* ------------------------------------------------------------
   TANLOVLI JAVOB
   ------------------------------------------------------------ */

function ChoiceExercise({ label = "Mashq", children }: ChoiceProps) {
  const uid = useId();
  const [picked, setPicked] = useState<{
    key: string;
    correct: boolean;
    why?: string;
  } | null>(null);

  const ctx: Ctx = {
    kind: "choice",
    showHint: false,
    showSolution: picked !== null,
    pickedKey: picked?.key ?? null,
    pick: (key, correct, why) => setPicked({ key, correct, why }),
    answered: picked !== null,
  };

  const tone =
    picked === null ? "neutral" : picked.correct ? "result" : "force";

  return (
    <ExCtx.Provider value={ctx}>
      <section className={`ex tone-${tone}`} aria-labelledby={`${uid}-t`}>
        <p className="ex-label" id={`${uid}-t`}>
          {label}
        </p>

        <div className="ex-body">
          {children}

          {picked && (
            <div className="ex-controls">
              <p className={`ex-msg ${picked.correct ? "is-ok" : "is-wrong"}`}>
                <b>
                  {picked.correct
                    ? "To'g'ri javob."
                    : "Javob noto'g'ri."}
                </b>
                {!picked.correct && picked.why ? ` ${picked.why}` : ""}
              </p>
            </div>
          )}
        </div>
      </section>
    </ExCtx.Provider>
  );
}
