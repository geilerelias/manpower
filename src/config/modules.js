export const SHEET_ID = "1rHfeihcMROOFLMRmJLclzfM_NQxblxu3QPucnbhPmAw";

export const sheetCandidates = [
  "Distrib. UNIRED",
  "Distrib. WOM",
  "Distrib. COLTEL",
  "rechazos",
  "FME",
  "Hoja1",
  "Base",
  "Dashboard",
  "Master",
  "Tickets",
  "Datos",
  "Raw",
  "Export"
];

export const coreModules = {
  unired: {
    key: "unired",
    label: "UNIRED",
    sheet: "Distrib. UNIRED",
    icon: "mdi-access-point-network",
    color: "teal",
    group: "sites",
    coordinateFields: ["Localizacion", "Localizaci\u00f3n"],
    fields: [
      "Fecha de Actualizaci\u00f3n",
      "Fecha de Actualizacion",
      "Coordinador",
      "ZONA",
      "CODIGO",
      "CodigoNetco",
      "Otros C\u00f3digos",
      "Otros Codigos",
      "OB",
      "INVENTARIO",
      "NIC",
      "TIPO SITIO",
      "Nombre",
      "Direccion",
      "Direcci\u00f3n",
      "Localizacion",
      "Localizaci\u00f3n",
      "MG",
      "Bateria",
      "Bater\u00eda"
    ],
    filters: ["ZONA", "Coordinador", "TIPO SITIO"]
  },
  wom: {
    key: "wom",
    label: "WOM",
    sheet: "Distrib. WOM",
    icon: "mdi-radio-tower",
    color: "indigo",
    group: "sites",
    coordinateFields: ["Localizacion", "Localizaci\u00f3n"],
    fields: [
      "Wom_Site_Code",
      "Site_Name",
      "Department",
      "Municipality",
      "Address",
      "torrero",
      "Torrero",
      "codigo_torrero",
      "Codigo Torrero",
      "Sitios de Acceso Especial por el Torrero",
      "Localizacion",
      "Localizaci\u00f3n",
      "Prioridad"
    ],
    filters: ["Prioridad", "Municipality", "Department"]
  },
  coltel: {
    key: "coltel",
    label: "COLTEL",
    sheet: "Distrib. COLTEL",
    icon: "mdi-domain",
    color: "blue",
    group: "sites",
    coordinateFields: ["Localizacion", "Localizaci\u00f3n"],
    fields: ["REGION", "TIPO SITIO", "DEPARTAMENTO", "MUNICIPIO", "CODIGO", "NIC", "ZONA", "SITE_NAME", "DIRECCION", "Localizacion", "Localizaci\u00f3n"],
    filters: ["REGION", "DEPARTAMENTO", "TIPO SITIO"]
  },
  rechazos: {
    key: "rechazos",
    label: "Rechazos",
    sheet: "rechazos",
    icon: "mdi-alert-circle-outline",
    color: "deep-orange",
    group: "rechazos",
    fields: [
      "COORDINADOIR",
      "COORDINADOR",
      "SITE ID",
      "TASK ID",
      "FME",
      "Audit Remark",
      "Feedback remark",
      "Feedback Remark",
      "Task title",
      "Task Title",
      "ESTADO",
      "Dias habiles transcurridos",
      "Dias Habiles Transcurridos"
    ],
    filters: ["COORDINADOIR", "COORDINADOR", "FME", "ESTADO"]
  },
  fme: {
    key: "fme",
    label: "Tecnicos FME",
    sheet: "FME",
    icon: "mdi-account-hard-hat",
    color: "cyan",
    group: "fme",
    coordinateFields: ["Latitude,Longitude", "Home Latitude,Home Longitud", "Home Latitude,Home Longitude"],
    fields: ["User Id", "FME Name", "Contractor", "Default FM Office", "FM Office", "Home Address", "Home Longitud", "Home Longitude", "Home Latitude", "Latitude", "Longitude"],
    filters: ["Contractor", "Default FM Office", "FM Office"]
  }
};

export const modules = coreModules;
export const visibleNavigationModules = Object.values(coreModules);
export const moduleList = visibleNavigationModules;
