export const cards = [
  {
    label:"ko-spaced-roles",
    raw:"주식회사 달빛소재\n해 외 영 업 팀 과 장 김 지 수\n서 울 특 별 시강남구 테헤란로 123\nEmail: jisu . kim @ moonlight . test\nWebsite: https : / / www . moonlight . test / team\n",
    expected:{company:"주식회사 달빛소재",department:"해외영업팀",title:"과장",name:"김지수",address:"서울특별시 강남구 테헤란로 123",email:"jisu.kim@moonlight.test",website:"https://www.moonlight.test/team"}
  },
  {
    label:"ko-glued-roles",
    raw:"하늘꽃연구소 주식회사\n박민준연구개발팀수석연구원\n부산광역시 해운대구 센텀로 20",
    expected:{company:"하늘꽃연구소 주식회사",department:"연구개발팀",title:"수석 연구원",name:"박민준",address:"부산광역시 해운대구 센텀로 20"}
  },
  {
    label:"ko-unlisted-roles",
    raw:"주식회사 온새벽\n백지현디지털전환추진실총괄책임자\n인천광역시 연수구 아트센터대로 8",
    expected:{company:"주식회사 온새벽",department:"디지털전환추진실",title:"총괄 책임자",name:"백지현",address:"인천광역시 연수구 아트센터대로 8"}
  },
  {
    label:"zh-printed-brand",
    raw:"光 年 設 計 股份有限公司\n林 曉 星\n行 銷 部\n專 案 經 理",
    expected:{company:"光 年 設 計 股份有限公司",department:"行銷部",title:"專案經理",name:"林曉星"}
  },
  {
    label:"en-camel-case",
    raw:"Faux Labs LLC\nMorganFauxSalesManager\nMarketingDepartment\nMail: morgan @ faux . test\nhttps : / / faux . test",
    expected:{company:"Faux Labs LLC",department:"Marketing Department",title:"Sales Manager",name:"Morgan Faux",email:"morgan@faux.test",website:"https://faux.test"}
  },
  {
    label:"ja-spaced-roles",
    raw:"未来標本 株式会社\n佐 藤 星 乃\n営 業 部\n営 業 部 長",
    expected:{company:"未来標本 株式会社",department:"営業部",title:"営業部長",name:"佐藤星乃"}
  },
  {
    label:"mixed-compound-surname",
    raw:"Blue Orbit Studio\n전략기획팀팀장남궁별하\nCreativeDirector",
    expected:{company:"Blue Orbit Studio",department:"전략기획팀",title:"팀장",name:"남궁별하"}
  },
  {
    label:"en-proper-name-casing",
    raw:"North Oak Studio\nDeShawn McDonald\nArt Director",
    expected:{company:"North Oak Studio",title:"Art Director",name:"DeShawn McDonald"}
  }
];
