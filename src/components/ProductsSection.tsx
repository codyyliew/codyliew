import { products } from "@/lib/portfolioData";

type Product = (typeof products)[number];

const isCurrent = (product: Product) => product.period.endsWith("Present");

function ProductCard({ product }: { product: Product }) {
  const content = (
    <>
      <div className="site-product-head">
        <h4>{product.name}</h4>
        <span className="site-period">{product.period}</span>
      </div>
      <p className="site-card-kicker site-product-role">
        {product.role} · {product.company} · {product.location}
      </p>
      <p className="site-card-body">{product.description}</p>
      <ul className="site-product-list">
        {product.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <div className="site-chips">
        {product.tags.map((tag) => (
          <span key={tag} className="site-tag">{tag}</span>
        ))}
      </div>
    </>
  );

  if (!product.url) {
    return <div className="site-card">{content}</div>;
  }
  return (
    <a href={product.url} target="_blank" rel="noopener noreferrer" className="site-card site-card-link">
      {content}
    </a>
  );
}

export default function ProductsSection() {
  return (
    <section id="experience" className="site-section">
      <h3 className="site-label">Experience</h3>
      <ol className="site-timeline">
        {products.map((product) => (
          <li
            key={`${product.company}-${product.role}`}
            className={isCurrent(product) ? "site-timeline-item site-timeline-current" : "site-timeline-item"}
          >
            {isCurrent(product) && <span className="site-timeline-badge">Current</span>}
            <ProductCard product={product} />
          </li>
        ))}
      </ol>
    </section>
  );
}
