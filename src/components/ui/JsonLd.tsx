interface JsonLdProps {
  id: string;
  data: Record<string, unknown>;
}

/**
 * Renders structured Schema.org JSON-LD using verified corporate and product facts only.
 * Escapes `<` characters per Next.js JSON-LD hardening guidance to prevent inline script breakout.
 */
export function JsonLd({ id, data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
