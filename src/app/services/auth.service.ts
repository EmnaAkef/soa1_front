import { Injectable } from '@angular/core';
import { User } from '../model/user.model';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { JwtHelperService } from '@auth0/angular-jwt';
import { tap } from 'rxjs/operators';


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  /* 
  users: User[] = [{"username":"admin","password":"123","roles":['ADMIN']},
                   {"username":"nadhem","password":"123","roles":['USER']} ]; */

  public loggedUser!: string;
  public isloggedIn: Boolean = false;
  public roles!: string[];

  apiURL: string = 'http://localhost:8083/users';
  token!: string;

  private helper = new JwtHelperService();

  public regitredUser: User = new User();


  constructor(private router: Router, private http: HttpClient) {
    
  this.loadToken();

  }


  
  setRegistredUser(user: User) {
    this.regitredUser = user;
  }
  getRegistredUser() {
    return this.regitredUser;
  }

  login(user: User) {
  return this.http.post<User>(this.apiURL + '/login', user, {
    observe: 'response',
  }).pipe(
    tap((response) => {
      const authHeader = response.headers.get('Authorization');
      if (authHeader) {
        const jwt = authHeader.replace('Bearer ', '');
        this.saveToken(jwt);
      }
    })
  );
}

  getToken(): string {
    return this.token;
  }

  saveToken(jwt: string) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('jwt', jwt);
      this.token = jwt;
      this.isloggedIn = true;
      this.decodeJWT();
    }
  } catch (e) {
    console.error('Erreur d\'accès au localStorage', e);
  }
}

  decodeJWT() {
    if (this.token == undefined) return;
    const decodedToken = this.helper.decodeToken(this.token);
    this.roles = decodedToken.roles;
    this.loggedUser = decodedToken.sub;
  }
  loadToken() {
    this.token = localStorage.getItem('jwt')!;
    this.decodeJWT();
  }

  logout() {
    this.loggedUser = undefined!;
    this.roles = undefined!;
    this.token = undefined!;
    this.isloggedIn = false;
    localStorage.removeItem('jwt');
    this.router.navigate(['/login']);
  }

  /*   SignIn(user :User):Boolean{
    let validUser: Boolean = false;
    this.users.forEach((curUser) => {
      if(user.username== curUser.username && user.password==curUser.password) {
        validUser = true;
        this.loggedUser = curUser.username;
        this.isloggedIn = true;
        this.roles = curUser.roles;
        localStorage.setItem('loggedUser',this.loggedUser);
        localStorage.setItem('isloggedIn',String(this.isloggedIn));
      }
    });

     return validUser;
  } */

  isAdmin(): Boolean {
    if (!this.roles)
      //this.roles== undefiened
      return false;
    return this.roles.indexOf('ADMIN') > -1;
  }

  isTokenExpired(): Boolean {
    return this.helper.isTokenExpired(this.token);
  }

  registerUser(user: User) {
    return this.http.post<User>(this.apiURL + '/register', user, {
      observe: 'response',
    });
  }


  validateEmail(code : string){
    return this.http.get<User>(this.apiURL+'/verifyEmail/'+code);
    }

  /*  setLoggedUserFromLocalStorage(login : string) {
    this.loggedUser = login;
    this.isloggedIn = true;
    this.getUserRoles(login);
  } */

  /*  getUserRoles(username :string){    
    this.users.forEach((curUser) => {
      if( curUser.username == username ) {
          this.roles = curUser.roles;
      }
    });
  } */
}
