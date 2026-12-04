"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import { couponAction } from "@/app/actions/cart";
import type { FormState } from "@/lib/forms";
import { ctaOutline, field } from "@/components/checkout/ui";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${ctaOutline} px-5`}>
      {children}
    </button>
  );
}

/** Carte « Code promo » (php-cart/coupon.phtml) : champ + « Appliquer », ou code appliqué + « Retirer ». */
export function CouponForm({ code }: { code: string | null }) {
  const router = useRouter();
  const [state, action] = useActionState<FormState, FormData>(couponAction, undefined);
  const titleId = useId();
  const errorId = useId();

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="type-overline mb-3 flex items-center gap-2 text-fg">
        <Icon name="tag" size={16} className="text-gold-700" />
        Code promo
      </h2>
      <form action={action} key={code ?? "none"}>
        <div className="flex gap-2">
          <label className="flex-1">
            <span className="sr-only">Code promo</span>
            <input
              type="text"
              name="coupon_code"
              className={field}
              defaultValue={code ?? state?.values?.coupon_code ?? ""}
              placeholder="Votre code"
              autoComplete="off"
              readOnly={Boolean(code)}
              required={!code}
              aria-invalid={state?.error ? true : undefined}
              aria-describedby={state?.error ? errorId : undefined}
            />
          </label>
          {code ? (
            <>
              <input type="hidden" name="remove" value="1" />
              <Submit>Retirer</Submit>
            </>
          ) : (
            <Submit>Appliquer</Submit>
          )}
        </div>
        {state?.error && (
          <p id={errorId} role="alert" className="mt-2 text-xs leading-4 text-danger">
            {state.error}
          </p>
        )}
        {code && (
          <p className="mt-3 inline-flex items-center gap-1 bg-success-bg px-2.5 py-1 text-xs leading-4 font-semibold text-success" role="status">
            Code appliqué : {code}
          </p>
        )}
      </form>
    </section>
  );
}
