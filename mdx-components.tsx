import type { MDXComponents } from "mdx/types";
import VectorDiagram from "@/components/sim/VectorDiagram";
import ProjectionDiagram from "@/components/sim/ProjectionDiagram";
import SupportTypes from "@/components/sim/SupportTypes";
import FreeBodyDiagram from "@/components/sim/FreeBodyDiagram";
import PlotXY from "@/components/sim/PlotXY";
import ForceAnatomy from "@/components/sim/ForceAnatomy";
import MomentDiagram from "@/components/sim/MomentDiagram";
import CoupleDiagram from "@/components/sim/CoupleDiagram";
import ReductionDiagram from "@/components/sim/ReductionDiagram";
import BeamReactions from "@/components/sim/BeamReactions";
import CentroidDiagram from "@/components/sim/CentroidDiagram";
import FrictionDiagram from "@/components/sim/FrictionDiagram";
import TrussViewer from "@/components/sim/TrussViewer";
import MotionDiagram from "@/components/sim/MotionDiagram";
import MechanismAnimator from "@/components/sim/MechanismAnimator";
import RotationDiagram from "@/components/sim/RotationDiagram";
import { Taxmin, Xato, Chiqarish, Qadam, Tekshiruv } from "@/components/lesson/Teach";
import { Taxmin1, Chuqur1, Xato1, Chiqarish1, Qadam1, IsbotBlok1, Malumotnoma1, Tekshiruv1, Asos1 } from "@/components/lesson/Teach1";
import Exercise, {
  Question,
  Hint,
  Solution,
  Choice,
} from "@/components/exercise/Exercise";
import {
  Tarif,
  Aksioma,
  Teorema,
  Isbot,
  Natija,
  Eslatma,
} from "@/components/lesson/Blocks";
import Reveal from "@/components/ui/Reveal";

/**
 * Komponentlar shu yerda ro'yxatga olinadi.
 * Shundan keyin ular MDX fayllarda import qilmasdan ishlatiladi.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // nazariy bloklar
    Tarif,
    Aksioma,
    Teorema,
    Isbot,
    Natija,
    Eslatma,
    // simulyatsiyalar
    VectorDiagram,
    ProjectionDiagram,
    SupportTypes,
    FreeBodyDiagram,
    PlotXY,
    ForceAnatomy,
    MomentDiagram,
    CoupleDiagram,
    ReductionDiagram,
    BeamReactions,
    CentroidDiagram,
    FrictionDiagram,
    TrussViewer,
    MotionDiagram,
    MechanismAnimator,
    RotationDiagram,
    Taxmin, Xato, Chiqarish, Qadam, Tekshiruv,
    Taxmin1, Chuqur1, Xato1, Chiqarish1, Qadam1, IsbotBlok1, Malumotnoma1, Tekshiruv1, Asos1,
    // mashqlar
    Exercise,
    Question,
    Hint,
    Solution,
    Choice,
    // interfeys
    Reveal,
    ...components,
  };
}
