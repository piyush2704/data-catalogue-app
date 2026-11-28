import { useContext } from 'react';
import { CatalogueContext } from '../context/CatalogueContext.js';

export function useCatalogue() {
  return useContext(CatalogueContext);
}
