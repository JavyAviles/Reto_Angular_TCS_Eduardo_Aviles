import { Routes } from '@angular/router';
import { ProductListComponent } from './features/products/product-list/product-list.component';
import { ProductFormComponent } from './features/products/product-form/product-form.component';

export const routes: Routes = [
    { path: 'products', component: ProductListComponent },
    { path: 'products/add', component: ProductFormComponent },
    { path: 'products/edit', component: ProductFormComponent },
    { path: '', redirectTo: 'products', pathMatch: 'full' },
    { path: '**', redirectTo: 'products' }
];
