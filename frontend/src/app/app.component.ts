import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OverviewComponent } from './components/overview/overview.component';
import { CriteriaComponent } from './components/criteria/criteria.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { AssetsComponent } from './components/assets/assets.component';
import { CatalogsComponent } from './components/catalogs/catalogs.component';
import { RisksComponent } from './components/risks/risks.component';
import { TreatmentComponent } from './components/treatment/treatment.component';
import { SoaComponent } from './components/soa/soa.component';
import { ReportsComponent } from './components/reports/reports.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    OverviewComponent,
    CriteriaComponent,
    ProjectsComponent,
    AssetsComponent,
    CatalogsComponent,
    RisksComponent,
    TreatmentComponent,
    SoaComponent,
    ReportsComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'ISO 27001 / NIST CSF Risk Platform';
  activeTab: 'overview' | 'criteria' | 'projects' | 'assets' | 'catalogs' | 'risks' | 'treatment' | 'soa' | 'reports' =
    'overview';

  setTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
  }
}
