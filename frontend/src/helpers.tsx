export const validateString = (value : string | undefined, valueName : string) : string => {
    if (typeof value == 'undefined') {
        throw Error(valueName+" is undefined!");
    }
    if (typeof value != 'string') {
        throw Error(valueName+" is not string!");
    }
    value = value.trim();
    if (value.length === 0) {
        throw Error(valueName+' cannot be an empty string or just spaces!');
    }
    return value;
}