import { createApp } from 'vue'
import PrimeVue from 'primevue/config';
import Aura from "@primevue/themes/aura";
import './style.css'
import App from './App.vue'

import router from './router'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import Button from 'primevue/button';
import InputText from 'primevue/inputtext'
import 'primeicons/primeicons.css';
import ConfirmationService from 'primevue/confirmationservice';
import ConfirmDialog from 'primevue/confirmdialog';
import ToastService from 'primevue/toastservice';
import Toast from 'primevue/toast';




const app = createApp(App);

app.use(PrimeVue, {
    theme: {
        preset: Aura,

        },
});


app.use(PrimeVue);
app.component('Button', Button);
app.component('InputText', InputText)
app.use(ConfirmationService);
app.component('ConfirmDialog', ConfirmDialog);
app.use(ToastService);
app.component('Toast', Toast);




app.use(router).mount('#app');

