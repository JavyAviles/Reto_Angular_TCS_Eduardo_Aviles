import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent implements OnInit {
  //inyeccion de dependencia
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private productService = inject(ProductService);

  isEditMode = signal(false);
  productForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.setupDateListener();

    const productToEdit = history.state?.['product'];

    //const navigation = this.router.getCurrentNavigation();

    if (productToEdit){
      const formattedProduct = {
      ...productToEdit,
      date_release: this.formatDate(productToEdit.date_release),
      date_revision: this.formatDate(productToEdit.date_revision)
    };
      this.isEditMode.set(true);
      this.productForm.patchValue(productToEdit);
      this.productForm.get('id')?.disable();
    }
  }

  private formatDate(date: string | Date): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  private initForm(): void{
    this.productForm = this.fb.group({
      id:['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(10)
      ]],
      name:['', [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(100)
      ]],
      description:['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200)
      ]],
      date_release: ['', [
      Validators.required, 
      this.dateReleaseValidator // <-- Agregamos nuestra validación personalizada
      ]],
      logo:['', Validators.required],
      date_revision:[{value: '', disabled: true}, [Validators.required]]
    });
  }

  private setupDateListener():void{
    this.productForm.get('date_release')?.valueChanges.subscribe(value=>{
      if(value){
        const date = new Date(value);
        date.setFullYear(date.getFullYear()+1);
        const formattedDate = date.toISOString().split('T')[0];
        this.productForm.get('date_revision')?.setValue(formattedDate);
      }
    });
  }

  private dateReleaseValidator(control:any){
    if(!control.value) return null;
    const selectedDate = new Date(control.value);
    const today = new Date();
    //comparar el dia
    today.setHours(0,0,0,0);
    selectedDate.setHours(0,0,0,0);

    return selectedDate >= today ? null: {dateInvalid:true};
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      const productData = this.productForm.getRawValue();
      const id = productData.id;

      if (this.isEditMode()) {
        this.productService.updateProduct(id, productData).subscribe({
          next: () => this.router.navigate(['/products']),
          error: (err) => console.error('Error al actualizar', err)
        });
      } else {
        this.productService.verifyIdExists(id).subscribe(exists => {
          if (exists) {
            this.productForm.get('id')?.setErrors({ duplicated: true });
          } else {
            this.productService.createProduct(productData).subscribe({
              next: () => this.router.navigate(['/products']),
              error: (err) => console.error('Error al crear', err)
            });
          }
        });
      }
    } else {
      this.productForm.markAllAsTouched();
    }
  }

  onReset(): void {
    this.productForm.reset();
    if(this.isEditMode()){
      this.productForm.get('id')?.disable();
    }
  }

}
