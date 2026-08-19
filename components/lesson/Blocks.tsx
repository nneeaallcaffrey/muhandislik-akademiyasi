import { ReactNode } from "react";

/**
 * Nazariy bloklar — barcha darslarda ishlatiladi.
 *
 * Har bir fan o'z tushunchalar tizimiga ega: ta'rif, aksioma,
 * teorema, isbot, natija. Ular matndan vizual ajratilishi kerak,
 * chunki talaba ularni qayta topib o'qiydi.
 *
 * MDX'da shunday ishlatiladi:
 *
 *   <Tarif nomi="Kesishuvchi kuchlar sistemasi">
 *     Matn...
 *   </Tarif>
 */

type BlockProps = {
  /** Blok sarlavhasi, masalan tushuncha nomi */
  nomi?: string;
  /** Raqami, masalan "2.1" */
  raqam?: string;
  children: ReactNode;
};

function Block({
  kind,
  kindLabel,
  nomi,
  raqam,
  children,
}: BlockProps & { kind: string; kindLabel: string }) {
  return (
    <section className={`blk blk-${kind}`}>
      <p className="blk-head">
        <span className="blk-kind">{kindLabel}</span>
        {raqam && <span className="blk-no">{raqam}</span>}
        {nomi && <span className="blk-name">{nomi}</span>}
      </p>
      <div className="blk-body">{children}</div>
    </section>
  );
}

/** Ta'rif — yangi tushuncha kiritiladi */
export function Tarif(props: BlockProps) {
  return <Block kind="tarif" kindLabel="Ta'rif" {...props} />;
}

/** Aksioma — isbotsiz qabul qilinadigan da'vo */
export function Aksioma(props: BlockProps) {
  return <Block kind="aksioma" kindLabel="Aksioma" {...props} />;
}

/** Teorema — isbotlanadigan da'vo */
export function Teorema(props: BlockProps) {
  return <Block kind="teorema" kindLabel="Teorema" {...props} />;
}

/** Natija — teoremadan bevosita kelib chiqadigan xulosa */
export function Natija(props: BlockProps) {
  return <Block kind="natija" kindLabel="Natija" {...props} />;
}

/** Isbot — teoremadan keyin keladi */
export function Isbot({ children }: { children: ReactNode }) {
  return (
    <section className="blk blk-isbot">
      <p className="blk-head">
        <span className="blk-kind">Isbot</span>
      </p>
      <div className="blk-body">{children}</div>
      <span className="blk-end" aria-label="isbot tugadi">
        ∎
      </span>
    </section>
  );
}

/** Eslatma — ogohlantirish yoki muhim tafsilot */
export function Eslatma({ children }: { children: ReactNode }) {
  return (
    <aside className="blk blk-eslatma">
      <p className="blk-head">
        <span className="blk-kind">Eslatma</span>
      </p>
      <div className="blk-body">{children}</div>
    </aside>
  );
}
