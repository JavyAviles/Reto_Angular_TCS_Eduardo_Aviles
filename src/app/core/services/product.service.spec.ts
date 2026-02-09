import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:3002/bp/products';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Asegura que no queden peticiones pendientes
  });

  it('should get products and map data', (done) => {
    const mockProducts: Product[] = [{ id: '1', name: 'Test' } as any];
    
    service.getProducts().subscribe(products => {
      expect(products).toEqual(mockProducts);
      done();
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush({ data: mockProducts });
  });

  it('should create, update, verify and delete products', () => {
    const dummyProd: Product = { id: 'test' } as any;

    // Test Create
    service.createProduct(dummyProd).subscribe();
    httpMock.expectOne(apiUrl).flush({});

    // Test Update
    service.updateProduct('test', dummyProd).subscribe();
    httpMock.expectOne(`${apiUrl}/test`).flush({});

    // Test Verify ID
    service.verifyIdExists('test').subscribe();
    httpMock.expectOne(`${apiUrl}/verification/test`).flush(true);

    // Test Delete
    service.deleteProduct('test').subscribe();
    httpMock.expectOne(`${apiUrl}/test`).flush({});
  });

  it('should manage selected product signals', () => {
    const dummyProd: Product = { id: 'test', name: 'Signal Test' } as any;
    
    service.setProductToEdit(dummyProd);
    expect(service.getProductToEdit()).toEqual(dummyProd);

    service.setProductToEdit(null);
    expect(service.getProductToEdit()).toBeNull();
  });
});