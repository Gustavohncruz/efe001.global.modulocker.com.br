import { useField } from 'formik'
import Flag from './world-flag'
import { Label } from '../label'
import { InputMask } from '../input-mask'
import { countries, type Country } from './countries'
import { twMerge } from 'tailwind-merge'
import { useState, useRef, useEffect } from 'react'
import { normalizeBrPhone, type NormalizedMask } from '@/constants/masks'

const convertMask = (phoneMask: string): string => {
  return phoneMask.replace(/#/g, '9')
}

const getBrazilianPhoneMask = (value: string): string => {
  const digits = value.replace(/\D/g, '')

  if (digits.length <= 10) {
    return '(99)9999-9999'
  }

  return '(99)99999-9999'
}

interface InputCodeCountryPhoneProps {
  name: string
  country?: string
  labelCountry?: string
  labelPhone?: string
  required?: boolean
}

const InputCodeCountryPhone = ({
  name,
  country = 'country',
  labelCountry = 'País',
  labelPhone = 'Telefone celular',
  required = false,
}: InputCodeCountryPhoneProps) => {
  const [countryField, , countryHelpers] = useField(country)
  const [, , phoneHelpers] = useField(name)
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedCountry =
    countries.find((c) => c.code === countryField.value) || countries[0]

  const getPhoneMask = (): string | NormalizedMask => {
    if (selectedCountry.code === 'BR') {
      return { pattern: getBrazilianPhoneMask, normalize: normalizeBrPhone }
    }
    return convertMask(selectedCountry.phoneMask)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleCountrySelect = (country: Country) => {
    countryHelpers.setValue(country.code)
    phoneHelpers.setValue('')
    setIsOpen(false)
  }

  return (
    <div className="flex gap-3">
      <div className="flex flex-col" ref={dropdownRef}>
        <Label label={labelCountry} required={required} />
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={twMerge(
              'flex h-9.5 items-center gap-2 rounded-md! px-3 py-2 text-sm outline-none! bg-transparent!',
              'border! border-solid! border-slate-300! hover:border-[#FF6500]! focus:border-[#FF6500]! focus:ring-1 focus:ring-[#FF6500] transition duration-300',
            )}
          >
            <Flag
              code={selectedCountry.code}
              className="h-5 w-7 object-cover"
            />
            <svg
              className={twMerge(
                'h-4 w-4 text-slate-400 transition-transform',
                isOpen && 'rotate-180',
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {isOpen && (
            <div className="absolute top-full left-0 z-10 mt-1 w-64 max-h-60 overflow-y-auto rounded-md border border-slate-300 bg-white! shadow-lg [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full">
              {countries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleCountrySelect(country)}
                  className={twMerge(
                    'flex w-full items-center gap-2 px-3 py-2 text-left text-sm bg-white! hover:bg-slate-100!',
                    selectedCountry.code === country.code && 'bg-slate-50!',
                  )}
                >
                  <Flag code={country.code} className="h-4 w-6 object-cover" />
                  <span className="text-slate-700">{country.name}</span>
                  <span className="ml-auto text-slate-400">
                    {country.dialCode}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <InputMask
          name={name}
          label={labelPhone}
          required={required}
          mask={getPhoneMask()}
          type="tel"
        />
      </div>
    </div>
  )
}

export { InputCodeCountryPhone }
