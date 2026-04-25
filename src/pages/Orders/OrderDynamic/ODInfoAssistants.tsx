import { Button, Col, Input, Row } from "antd";
import { useEffect, useState } from "react";
import { numberToArray } from "../../../utils/arrays.utils";
import type { ContentOrder, InfoAssistants } from "./types";

interface OTInputInfoProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ODInfoAssistants = ({ contentsOrder, infoTravellers, setInfoTravellers }: { contentsOrder: ContentOrder[]; infoTravellers: InfoAssistants; setInfoTravellers: React.Dispatch<React.SetStateAction<InfoAssistants>> }) => {
  const [toursToAskInfo, setToursToAskInfo] = useState<ContentOrder[]>([]);
  const [reload, setReload] = useState<boolean>(false);

  useEffect(() => setReload(true), [contentsOrder]);

  useEffect(() => {
    if (reload) {
      const needInfoCart: ContentOrder[] = [];
      const newInfoTravellers: InfoAssistants = {};

      for (let i = 0; i < contentsOrder.length; i++) {
        if (contentsOrder[i].TourAskAssistantInfo) {
          const alreadyIndex = needInfoCart.findIndex(t => t.HourTourID == contentsOrder[i].HourTourID);
          if (alreadyIndex == -1)
            needInfoCart.push({
              ...contentsOrder[i], ContOrdeUnits: parseInt(contentsOrder[i].ContOrdeUnits?.toString() ?? "0"),
            });
          else needInfoCart[alreadyIndex].ContOrdeUnits = (typeof needInfoCart[alreadyIndex].ContOrdeUnits === 'number' ? needInfoCart[alreadyIndex].ContOrdeUnits : 0) + parseInt(contentsOrder[i].ContOrdeUnits?.toString() ?? "0");
        }
      }

      // ensure no more ContOrdeUnits than the number of assistants

      for (let i = 0; i < needInfoCart.length; i++) {
        const assistantNumber = typeof needInfoCart[i].ContOrdeUnits === 'number' ? needInfoCart[i].ContOrdeUnits : 0;
        const hourTourId = needInfoCart[i].HourTourID;
        
        if (hourTourId !== undefined && infoTravellers[hourTourId] !== undefined) {
          newInfoTravellers[hourTourId] = {};
          
          // Type check before accessing properties
          if (typeof infoTravellers[hourTourId] === 'object' && infoTravellers[hourTourId] !== null) {
            const hourTourData = infoTravellers[hourTourId] as Record<number, Record<string, string> | undefined>;
            
            for (let j = 0; j < (assistantNumber || 0); j++) {
              if (hourTourData[j] !== undefined) {
                (newInfoTravellers[hourTourId] as Record<number, Record<string, string> | undefined>)[j] = hourTourData[j];
              }
            }
          }
        }
      }

      setToursToAskInfo(needInfoCart);
      setInfoTravellers(newInfoTravellers);
      setReload(false);
    }
  }, [contentsOrder, infoTravellers, reload, setInfoTravellers]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, hourTourId: number, index: number) => {
    const newInfoTravellers = { ...infoTravellers };

    if (!newInfoTravellers[hourTourId] || typeof newInfoTravellers[hourTourId] !== 'object' || newInfoTravellers[hourTourId] === null)
      newInfoTravellers[hourTourId] = {};

    const hourTourData = newInfoTravellers[hourTourId] as Record<number, Record<string, string> | undefined>;
    
    if (!hourTourData[index] || typeof hourTourData[index] !== 'object' || hourTourData[index] === null) {
      hourTourData[index] = {
        [e.target.name]: e.target.value
      };
    } else {
      hourTourData[index]![e.target.name] = e.target.value;
    }

    setInfoTravellers(newInfoTravellers);
  };

  const getInfoTraveller = (name: string, hourTourId: number, index: number): string => {
    if (
      infoTravellers[hourTourId] && 
      typeof infoTravellers[hourTourId] === 'object' && 
      infoTravellers[hourTourId] !== null
    ) {
      const hourTourData = infoTravellers[hourTourId] as Record<number, Record<string, string> | undefined>;
      if (
        hourTourData[index] && 
        typeof hourTourData[index] === 'object' && 
        hourTourData[index] !== null && 
        hourTourData[index]![name]
      ) {
        return hourTourData[index]![name];
      }
    }
    return "";
  };

  const autofillWithFirstInfo = (i: number) => {
    const newInfoTravellers = { ...infoTravellers };
    const firstTourId = toursToAskInfo[0]?.HourTourID;
    const firstInfo = firstTourId ? infoTravellers[firstTourId] : undefined;

    const actualTour = toursToAskInfo[i];
    if (!actualTour?.HourTourID) return;

    if (firstInfo && typeof firstInfo === 'object' && firstInfo !== null) {
      const firstInfoData = firstInfo as Record<number, Record<string, string>>;
      const actualTourId = actualTour.HourTourID;
      
      const minLength = Math.min(
        Object.keys(firstInfoData || {}).length,
        actualTour.ContOrdeUnits ?? 0
      );

      for (let j = 0; j < minLength; j++) {
        if (!newInfoTravellers[actualTourId])
          newInfoTravellers[actualTourId] = {};
          
        const actualTourData = newInfoTravellers[actualTourId] as Record<number, Record<string, string> | undefined>;
        if (!actualTourData[j])
          actualTourData[j] = { ...firstInfoData[j] };
      }
    }

    setInfoTravellers(newInfoTravellers);
  };

  const OTInputInfo = ({ label, name, value, onChange }: OTInputInfoProps) => {
    return (
      <Col md={6}>
        <Input
          name={name}
          value={value}
          onChange={e => onChange(e)}
          placeholder={label}
        />
      </Col>
    );
  };

  return (
    <>
      <Row>
        {toursToAskInfo.map((t, i) =>
          <Col md={24} key={'tourToAskInfo-' + i}>
            <div className="form_title">
              <h3><strong>{i + 1}</strong>. {t.TourName}</h3>
              {i != 0
                ? <Button
                  onClick={() => autofillWithFirstInfo(i)}
                >Rellenar Con Información Anterior</Button>
                : null
              }
            </div>
            <div className="step">
              {t.ContOrdeUnits ? numberToArray(t.ContOrdeUnits).map(n =>
                <Row key={'infoTraveller-' + n}>
                  <Col md={24}>
                    <h5 style={{
                      margin: 0, padding: 0, paddingBottom: 5, fontSize: 15
                    }}>Visitante {n + 1}</h5>
                  </Col>
                  {t.AskTourFullname
                    ? <OTInputInfo label={"Nombre Completo"}
                      name={"AssiContFullname"} value={getInfoTraveller("AssiContFullname", t.HourTourID!, n)}
                      onChange={e => handleChange(e, t.HourTourID!, n)}
                    /> : null
                  }
                  {t.AskTourIdentification
                    ? <OTInputInfo label={"Identificación"}
                      name={"AssiContIdentification"} value={getInfoTraveller("AssiContIdentification", t.HourTourID!, n)}
                      onChange={e => handleChange(e, t.HourTourID!, n)}
                    /> : null
                  }
                  {t.AskTourCountry
                    ? <OTInputInfo label={"Nacionalidad"}
                      name={"AssiContCountry"} value={getInfoTraveller("AssiContCountry", t.HourTourID!, n)}
                      onChange={e => handleChange(e, t.HourTourID!, n)}
                    /> : null
                  }
                  {t.AskTourCountryProvince
                    ? <OTInputInfo label={"País (Provincia para España)"}
                      name={"AssiContCountryProvince"} value={getInfoTraveller("AssiContCountryProvince", t.HourTourID!, n)}
                      onChange={e => handleChange(e, t.HourTourID!, n)}
                    /> : null
                  }
                  {t.AskTourAge
                    ? <OTInputInfo label={"Fecha de Nacimiento"}
                      name={"AssiContAge"} value={getInfoTraveller("AssiContAge", t.HourTourID!, n)}
                      onChange={e => handleChange(e, t.HourTourID!, n)}
                    /> : null
                  }
                </Row>
              ) : null}
            </div>
          </Col>
        )}
      </Row>
    </>
  );
};

export default ODInfoAssistants;