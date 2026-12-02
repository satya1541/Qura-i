interface JsonLdProps {
  id: string;
  data: Record<string, unknown>;
}

/**
 * Renders structured Schema.org JSON-LD using verified corporate and product facts only.
 */
export function JsonLd({ id, data }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
