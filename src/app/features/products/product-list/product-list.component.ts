import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';


@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit{
  private productService = inject(ProductService);
  private router = inject(Router);
  //signal para el estado
  allProducts = signal<Product[]>([]);
  searchTerm = signal('');
  pageSize = signal(5);
  activeMenuId = signal<string | null>(null);

  showDeleteModal = signal(false);
  producToDelete = signal<Product | null>(null);

  filteredProducts = computed(()=>{
    const search = this.searchTerm().toLocaleLowerCase();
    const filtered = this.allProducts().filter(p =>
      p.name.toLocaleLowerCase().includes(search) ||
      p.description.toLowerCase().includes(search)
    );
    return filtered.slice(0, this.pageSize());
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void{
    this.productService.getProducts().subscribe(prods => {
    this.allProducts.set(prods);
    });
  }

  onSearch(event: Event){
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  onPageSizeChange(event: Event){
    const value = (event.target as HTMLInputElement).value;
    this.pageSize.set(Number(value));
  }

  toggleMenu(id: string){
    this.activeMenuId.update(current => current === id? null : id)
  }

  goToEdit(product: any){
    this.productService.setProductToEdit(product);
    this.router.navigate(['/products/edit'], {state: {product}});
  }

  navigateToAdd(){
    this.router.navigate(['/products/add']);
  }

  openDeleteConfirm(product:Product){
    this.producToDelete.set(product);
    this.showDeleteModal.set(true);
    this.activeMenuId.set(null);
  }

  closeModal(){
    this.showDeleteModal.set(false);
    this.producToDelete.set(null);
  }

  confirmDelete(){
    const id = this.producToDelete()?.id;
    if(id){
      this.productService.deleteProduct(id).subscribe({
        next: ()=>{
          this.loadProducts();
          this.closeModal();
        },
        error: (err) => console.error('Error al eliminar', err)
      });
    }
  }
}
