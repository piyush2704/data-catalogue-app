import { CataloguePage } from './features/catalogue/components/CataloguePage.jsx';
import { CatalogueProvider } from './features/catalogue/context/CatalogueProvider.jsx';

export default function App() {
  return <CatalogueProvider><CataloguePage /></CatalogueProvider>;
}
