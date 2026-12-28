"use client";

import { useI18n } from "../../../../client/i18n/I18nProvider";
import { coolerTempWarning } from "../../model/batch-wizard.ts";
import BatchPhotoPicker from "../BatchPhotoPicker";
import WizardField, { type StageProps } from "./WizardField.tsx";
import { GRID, HINT, TITLE } from "./styles.ts";

export default function DepartureStage({ values, errors, change, photos }: StageProps) {
  const { t } = useI18n();
  const field = (key: "departedAt" | "coolerDeparture" | "departureLocation" | "marketSource" | "buyerName" | "buyerEmail") => ({
    id: key,
    value: values[key],
    error: errors[key],
    onChange: (value: string) => change({ [key]: value }),
  });
  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className={TITLE}>{t("wizard.stage.departure")}</h2>
        <p className={HINT}>{t("wizard.departure.desc")}</p>
      </div>
      <div className={GRID}>
        <WizardField {...field("departedAt")} type="datetime-local" label={t("wizard.field.departedAt")} />
        <WizardField
          {...field("coolerDeparture")}
          type="number"
          example="3.5"
          label={t("wizard.field.coolerDeparture")}
          warning={coolerTempWarning(values.coolerDeparture) ? t("wizard.warn.cooler") : null}
        />
        <WizardField {...field("departureLocation")} example={t("wizard.example.departureLocation")} label={t("wizard.field.departureLocation")} />
        <WizardField
          id="sourceType"
          value={values.sourceType}
          error={errors.sourceType}
          onChange={(sourceType) => change({ sourceType })}
          label={t("wizard.field.sourceType")}
          options={[
            ["market", t("wizard.source.market")],
            ["supermarket", t("wizard.source.supermarket")],
            ["farm", t("wizard.source.farm")],
          ]}
        />
        <WizardField {...field("marketSource")} wide example={t("wizard.example.marketSource")} label={t("wizard.field.marketSource")} />
        <WizardField {...field("buyerName")} example={t("wizard.example.buyerName")} label={t("wizard.field.buyerName")} />
        <WizardField {...field("buyerEmail")} type="email" optional example="nama@email.com" label={t("wizard.field.buyerEmail")} />
      </div>
      {photos && (
        <BatchPhotoPicker
          key={photos.key}
          prefix="departure"
          title={t("wizard.photo.departure")}
          hint={t("wizard.photo.format")}
          initialCaptions={photos.initialCaptions}
          initialFiles={photos.initialFiles}
          error={photos.error}
          onChange={photos.onChange}
        />
      )}
    </>
  );
}
