import { AbstractControl, ValidationErrors, Validator, ValidatorFn } from "@angular/forms";

export class CustomValidators{
    static dateAfterOneYear(releaseDateKey: string): ValidatorFn{
        return (control: AbstractControl): ValidationErrors | null =>{
            const releaseDateValue = control.parent?.get(releaseDateKey)?.value;
            const revisionDateValue = control.value;

            if(!releaseDateValue || !revisionDateValue) return null;

            const release = new Date(releaseDateValue);
            const revision = new Date(revisionDateValue);

            //verificacion de 1 año
            const expectedDate = new Date(release);
            expectedDate.setFullYear(release.getFullYear() + 1);

            return revision.getTime() === expectedDate.getTime()
            ? null : {invalidRevisionDate: true};
        };
    }
}