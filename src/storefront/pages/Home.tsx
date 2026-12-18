import IMG_HERO from '../assets/campaign.jpg';
import { ArrowRight, ShoppingBag, ShieldCheck, RotateCcw, Layers } from 'lucide-react';
import { api } from '../../api/client';
import { Category, list, toProduct } from '../../api/normalize';
import { navigate } from '../../routes';
import { btn, ErrorNote, Loading, useAsync } from '../../ui';
import { ProductGrid } from '../cards';
import { useShop } from '../shop';

function Section({ title, action, children }: { title: string; action?: () => void; children: React.ReactNode }) {
  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-8 py-7">
      <div className="flex items-end justify-between mb-6">
        <h2 className="font-serif-ed text-3xl font-semibold">{title}</h2>
        {action && <button onClick={action} className="font-sans-ed text-[11px] uppercase tracking-[0.12em] underline">View all</button>}
      </div>
      {children}
    </section>
  );
}

export default function Home({ categories, categoryStatus }: { categories: Category[]; categoryStatus: React.ReactNode }) {
  const { session } = useShop();
  const user = session.user?.id;
  const request = session.request;
  const latest = useAsync(async (signal) => list(await api('/latest-arrivals', { query: { per_page: 8 }, signal })).map(toProduct), []);
  const forYou = useAsync(async (signal) => user ? list(await request('/recommendations', { query: { limit: 8 }, signal })).map(toProduct) : [], [user, request]);
  const recent = useAsync(async (signal) => user ? list(await request('/recently-viewed', { query: { limit: 12 }, signal })).map(toProduct) : [], [user, request]);

  return (
    <>
      <section className="campaign">
        <img src={IMG_HERO} alt="" />
        <div>
          <p>New season collection</p>
          <h1>Indian Fashion<br />for Modern Lives</h1>
          <button onClick={() => navigate('/shop')}>Shop the Collection <ArrowRight size={20} /></button>
        </div>
      </section>
      <div className="store-benefits">
        {([[Layers,'Wide Fashion Range','Browse categories','/categories'],[ShoppingBag,'Curated Styles','Latest arrivals','/latest-arrivals'],
          [ShieldCheck,'Your Account','Manage your details','/account/profile'],[RotateCcw,'Returns','Track requests','/account/returns']] as const)
          .map(([Icon,title,detail,path]) => <button key={path} onClick={() => navigate(path)}>
            <Icon strokeWidth={1.4} size={31} /><span><b>{title}</b>{detail}</span>
          </button>)}
      </div>

      {categoryStatus ? <Section title="Shop by Category">{categoryStatus}</Section> : categories.length > 0 && (
        <Section title="Shop by Category" action={() => navigate('/categories')}>
          <div className="category-strip">
            {categories.slice(0, 6).map(c => (
              <button key={c.id} onClick={() => navigate('/shop?category=' + encodeURIComponent(c.slug))}>
                {c.image ? <img src={c.image} alt="" /> : <span aria-hidden>{c.name.slice(0,1)}</span>}
                {c.name}
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Latest Arrivals" action={() => navigate('/latest-arrivals')}>
        {latest.loading ? <Loading /> : latest.error ? <ErrorNote message={latest.error} retry={latest.reload} />
          : latest.data?.length ? <ProductGrid products={latest.data} latest /> : <p className="text-sm text-brand-muted">No new arrivals right now.</p>}
      </Section>

      {!!forYou.data?.length && <Section title="Recommended for you"><ProductGrid products={forYou.data} /></Section>}
      {!!recent.data?.length && <Section title="Recently viewed"><ProductGrid products={recent.data} /></Section>}
    </>
  );
}
