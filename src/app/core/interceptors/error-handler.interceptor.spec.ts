import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { errorHandlerInterceptor } from './error-handler.interceptor';
import { throwError } from 'rxjs';

describe('errorHandlerInterceptor', () => {
  it('should catch error and throw it', (done) => {
    const mockRequest = new HttpRequest('GET', '/test');
    
    const nextSpy = {
      handle: jest.fn(() => throwError(() => new HttpErrorResponse({ 
        status: 500, 
        statusText: 'Server Error' 
      })))
    };

    TestBed.runInInjectionContext(() => {
      errorHandlerInterceptor(mockRequest, nextSpy.handle).subscribe({
        next: () => fail('El interceptor debería haber capturado el error'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(error.status).toBe(500);
          done();
        }
      });
    });
  });
});