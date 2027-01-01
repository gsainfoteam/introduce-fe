import ToyProjectThumbnail0 from "./assets/examples/0.png";
import ToyProjectThumbnail1 from "./assets/examples/1.png";
import ToyProjectThumbnail2 from "./assets/examples/2.png";
import ToyProjectThumbnail3 from "./assets/examples/3.svg";
import ToyProjectThumbnail4 from "./assets/examples/4.png";

interface ToyProject {
  id: number;
  title: {
    en: string;
    ko: string;
  };
  intendersId: number[];
  description: {
    en: string;
    ko: string;
  };
  thumbnail: string;
}

const toyProjects: ToyProject[] = [
  {
    id: 0,
    title: {
      en: "Yacht Dice",
      ko: "요트다이스",
    },
    intendersId: [90, 3, 96],
    description: {
      en: "A Yacht Dice game made with React, inspired by 51 Worldwide Games!",
      ko: "리액트로 만들어본 51 WorldWide Games의 요트다이스!",
    },
    thumbnail: ToyProjectThumbnail0,
  },
  {
    id: 1,
    title: {
      en: "InfoPedia",
      ko: "인포피디아",
    },
    intendersId: [9],
    description: {
      en: "An internal wiki for our team intendersId' information... Rumor has it that you can even see hidden stories of the team intenders?!",
      ko: "우리 팀과 팀원들의 정보를 기록한 내부용 위키... 각 팀원의 숨겨진 흑역사까지 볼 수 있다는 소문이..?!",
    },
    thumbnail: ToyProjectThumbnail1,
  },
  {
    id: 2,
    title: {
      en: "Meeting Minutes Automation",
      ko: "회의록 자동화",
    },
    intendersId: [23, 11],
    description: {
      en: "A program that automatically extracts and writes meeting minutes from Hangul (.hwp) files submitted by students.",
      ko: "학생회 제출용 한글 파일 회의록을 노션으로부터 자동 추출/작성해주는 프로그램",
    },
    thumbnail: ToyProjectThumbnail2,
  },
  {
    id: 3,
    title: {
      en: "Funline Skating",
      ko: "뻔라인 스케이팅",
    },
    intendersId: [111, 14, 98, 90],
    description: {
      en: "Enter a student ID and find the best 'Funline' (fastest path) in a fancy way!",
      ko: "학번을 입력하면 fancy하게 뻔선, 뻔후를 찾아주는 서비스",
    },
    thumbnail: ToyProjectThumbnail3,
  },
  {
    id: 4,
    title: {
      en: "Infoteam Blog",
      ko: "인포팀 블로그",
    },
    intendersId: [114, 97],
    description: {
      en: "A blog where Infoteam shares detailed technical and cultural insights—because keeping them to ourselves would be a waste!",
      ko: "인포팀의 보다 자세한 기술/문화, 우리만 알고 있기엔 아까우니까",
    },
    thumbnail: ToyProjectThumbnail4,
  },
];

export const getToyProjects = (lang: "ko" | "en") => {
  return toyProjects.map((project) => ({
    id: project.id,
    title: project.title[lang],
    intendersId: project.intendersId,
    description: project.description[lang],
    thumbnail: project.thumbnail,
  }));
};

export default toyProjects;
