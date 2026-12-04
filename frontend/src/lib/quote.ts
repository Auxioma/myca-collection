import "server-only";
import { customerGql } from "./auth";

/**
 * « Mes devis » (Myca_Quote, schema mycaQuotes) : données personnelles, jamais mises en cache.
 * Libellés, statuts, montants et dates arrivent formatés par Magento.
 */

export type QuoteStatus = { code: string; label: string; tone: string };

export type QuoteSummary = {
  id: number;
  increment_id: string;
  created_label: string;
  summary: string;
  priced: boolean;
  subtotal_excl_tax: string | null;
  tax_amount: string | null;
  grand_total: string | null;
  status: QuoteStatus;
  valid_until_label: string;
  has_pdf: boolean;
};

export type QuoteDetail = {
  quote: QuoteSummary;
  image_url: string | null;
  order_increment_id: string | null;
  proposal_note: string | null;
  items: { name: string; sku: string; qty: number; unit_price: string; row_total: string }[];
  steps: { label: string; date_label: string | null; done: boolean }[];
  actions: { code: string; label: string }[];
};

export type QuotesPage = {
  filter: string;
  search: string;
  total_count: number;
  kpis: { code: string; label: string; count: number }[];
  items: QuoteSummary[];
  selected: QuoteDetail | null;
};

export type QuoteResult = { success: boolean; message: string; quote_id: number | null };

const SUMMARY = `id increment_id created_label summary priced subtotal_excl_tax tax_amount grand_total
  status { code label tone } valid_until_label has_pdf`;

export async function getQuotes(args: { filter?: string; search?: string; selected?: number }): Promise<QuotesPage> {
  const data = await customerGql<{ mycaQuotes: QuotesPage }>(
    `query ($filter: String, $search: String, $selected: Int) {
      mycaQuotes(filter: $filter, search: $search, selected: $selected) {
        filter search total_count
        kpis { code label count }
        items { ${SUMMARY} }
        selected {
          quote { ${SUMMARY} }
          image_url order_increment_id proposal_note
          items { name sku qty unit_price row_total }
          steps { label date_label done }
          actions { code label }
        }
      }
    }`,
    { filter: args.filter || null, search: args.search || null, selected: args.selected || null },
    "/devis",
  );
  return data.mycaQuotes;
}

export const QUOTE_ACTION_MUTATION = `mutation ($id: Int!, $action: String!) {
  mycaQuoteAction(id: $id, action: $action) { success message quote_id }
}`;

export const REQUEST_QUOTE_MUTATION = `mutation ($note: String, $send: Boolean!) {
  mycaRequestQuote(note: $note, send: $send) { success message quote_id }
}`;

export const QUOTE_PDF_QUERY = `query ($id: Int!) { mycaQuotePdf(id: $id) { filename content_base64 } }`;
