import { Injectable, signal, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Product } from "../models/product.model";
import { Observable, map } from "rxjs";

@Injectable({providedIn: 'root'})
export class ProductService {
    private apiUrl = 'http://localhost:3002/bp/products';
    private http = inject(HttpClient);
    products = signal<Product[]>([]);  //signal para definir estado del product
    private selectedProduct = signal<Product | null>(null); //guardar provicionalmente

    getProducts():Observable<Product[]>{
        return this.http.get<{data: Product[]}>(this.apiUrl).pipe(map(response=>response.data));
    }

    createProduct(product:Product): Observable<any>{
        return this.http.post(this.apiUrl, product);
    }

    updateProduct(id:string, product:Partial<Product>):Observable<any>{
        return this.http.put(`${this.apiUrl}/${id}`, product);
    }

    verifyIdExists(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/verification/${id}`);
    }

    deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
    }

    setProductToEdit(product: Product | null) {
    this.selectedProduct.set(product);
    }

    getProductToEdit() {
    return this.selectedProduct();
    }
}